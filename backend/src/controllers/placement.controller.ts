import { NextFunction, Request, Response } from 'express';
import { Placement } from '../models/Placement';
import { Student } from '../models/Student';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/auth.middleware';
import { logAudit } from '../services/audit.service';

export async function listPlacements(req: Request, res: Response, next: NextFunction) {
  try {
    const query: Record<string, any> = {};
    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    const placements = await Placement.find(query)
      .populate('applications.student', 'fullName enrollmentId email phone')
      .populate('placedStudents.student', 'fullName enrollmentId')
      .sort({ createdAt: -1 });
    return sendSuccess(res, placements, 'Placements fetched');
  } catch (err) {
    next(err);
  }
}

export async function createPlacement(req: Request, res: Response, next: NextFunction) {
  try {
    const created = await Placement.create(req.body);
    await logAudit(req, 'CREATE', 'Placement', created._id.toString(), `Created job ${created.jobTitle} at ${created.companyName}`);
    return sendSuccess(res, created, 'Placement opportunity created', 201);
  } catch (err) {
    next(err);
  }
}

export async function updatePlacement(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await Placement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return next(new AppError('Placement not found', 404));
    await logAudit(req, 'UPDATE', 'Placement', updated._id.toString(), `Updated placement ${updated.jobTitle}`);
    return sendSuccess(res, updated, 'Placement updated');
  } catch (err) {
    next(err);
  }
}

export async function deletePlacement(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await Placement.findByIdAndDelete(req.params.id);
    if (!deleted) return next(new AppError('Placement not found', 404));
    await logAudit(req, 'DELETE', 'Placement', req.params.id, `Deleted placement ${deleted.jobTitle}`);
    return sendSuccess(res, { id: req.params.id }, 'Placement deleted');
  } catch (err) {
    next(err);
  }
}

export async function applyForPlacement(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(new AppError('Authentication required', 401));
    const student = await Student.findOne({ $or: [{ userId: req.user._id }, { email: req.user.email }] });
    if (!student) return next(new AppError('Student profile not found', 404));

    const placement = await Placement.findById(req.params.id);
    if (!placement) return next(new AppError('Placement job not found', 404));
    if (placement.status !== 'Open') return next(new AppError('Applications for this role are closed', 400));

    const alreadyApplied = placement.applications.some((a) => a.student.toString() === student._id.toString());
    if (alreadyApplied) return next(new AppError('You have already applied for this opportunity', 409));

    placement.applications.push({ student: student._id, status: 'Applied', appliedAt: new Date() });
    await placement.save();

    return sendSuccess(res, placement, 'Application submitted successfully');
  } catch (err) {
    next(err);
  }
}

export async function addPlacedStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement) return next(new AppError('Placement not found', 404));
    placement.placedStudents.push(req.body);
    await placement.save();
    return sendSuccess(res, placement, 'Placed student record added');
  } catch (err) {
    next(err);
  }
}
