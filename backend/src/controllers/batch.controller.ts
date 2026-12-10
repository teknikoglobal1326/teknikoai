import { NextFunction, Request, Response } from 'express';
import { Batch } from '../models/Batch';
import { Student } from '../models/Student';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex } from '../utils/slugify';
import { logAudit } from '../services/audit.service';

export async function listBatches(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'startDate', -1);
    const query: Record<string, any> = {};

    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    if (req.query.course && req.query.course !== 'all') query.course = req.query.course;
    if (req.query.trainer && req.query.trainer !== 'all') query.trainer = req.query.trainer;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ name: regex }, { code: regex }, { room: regex }];
    }

    const [batches, total, studentCounts] = await Promise.all([
      Batch.find(query)
        .populate('course', 'name slug duration')
        .populate('trainer', 'name email phone')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Batch.countDocuments(query),
      Student.aggregate([
        { $match: { status: { $ne: 'Archived' }, batch: { $ne: null } } },
        { $group: { _id: '$batch', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(studentCounts.map((c) => [String(c._id), c.count]));
    const enriched = batches.map((b) => ({
      ...b.toObject(),
      enrolledCount: countMap.get(b._id.toString()) || 0,
    }));

    return sendSuccess(res, enriched, 'Batches fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function getBatchDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate('course', 'name slug')
      .populate('trainer', 'name email phone photo');
    if (!batch) return next(new AppError('Batch not found', 404));

    const students = await Student.find({ batch: batch._id, status: { $ne: 'Archived' } }).sort({ fullName: 1 });
    return sendSuccess(res, { batch, students }, 'Batch details fetched');
  } catch (err) {
    next(err);
  }
}

export async function createBatch(req: Request, res: Response, next: NextFunction) {
  try {
    const batch = await Batch.create(req.body);
    await logAudit(req, 'CREATE', 'Batch', batch._id.toString(), `Created batch ${batch.code}`);
    return sendSuccess(res, batch, 'Batch created', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateBatch(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await Batch.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return next(new AppError('Batch not found', 404));
    await logAudit(req, 'UPDATE', 'Batch', updated._id.toString(), `Updated batch ${updated.code}`);
    return sendSuccess(res, updated, 'Batch updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteBatch(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await Batch.findByIdAndDelete(req.params.id);
    if (!deleted) return next(new AppError('Batch not found', 404));
    await logAudit(req, 'DELETE', 'Batch', req.params.id, `Deleted batch ${deleted.code}`);
    return sendSuccess(res, { id: req.params.id }, 'Batch deleted');
  } catch (err) {
    next(err);
  }
}
