import { NextFunction, Request, Response } from 'express';
import { Enquiry } from '../models/Enquiry';
import { Notification } from '../models/Notification';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex } from '../utils/slugify';
import { AuthRequest } from '../middleware/auth.middleware';
import { logAudit } from '../services/audit.service';

export async function submitEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    const enquiry = await Enquiry.create({
      ...req.body,
      status: 'New',
      history: [{ status: 'New', note: 'Enquiry submitted from website', updatedAt: new Date() }],
    });

    await Notification.create({
      recipientRole: 'Admin',
      title: 'New Course Enquiry',
      message: `${enquiry.name} (${enquiry.phone}) submitted a new enquiry.`,
      type: 'info',
      link: '/admin/dashboard/enquiries',
    });

    return sendSuccess(res, enquiry, 'Thank you! Your enquiry has been submitted.', 201);
  } catch (err) {
    next(err);
  }
}

export async function listEnquiries(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'createdAt', -1);
    const query: Record<string, any> = {};

    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    if (req.query.assignedStaff && req.query.assignedStaff !== 'all') query.assignedStaff = req.query.assignedStaff;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ name: regex }, { phone: regex }, { email: regex }, { courseNameFallback: regex }];
    }

    const [items, total] = await Promise.all([
      Enquiry.find(query)
        .populate('interestedCourse', 'name slug')
        .populate('assignedStaff', 'name email role')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Enquiry.countDocuments(query),
    ]);

    return sendSuccess(res, items, 'Enquiries fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function updateEnquiry(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return next(new AppError('Enquiry not found', 404));

    const { status, assignedStaff, followUpDate, notes } = req.body;
    if (status) enquiry.status = status;
    if (assignedStaff !== undefined) enquiry.assignedStaff = assignedStaff || undefined;
    if (followUpDate !== undefined) enquiry.followUpDate = followUpDate ? new Date(followUpDate) : undefined;
    if (notes !== undefined) enquiry.notes = notes;

    enquiry.history.push({
      status: status || enquiry.status,
      note: notes || `Updated status to ${status || enquiry.status}`,
      updatedBy: req.user?._id,
      updatedAt: new Date(),
    });

    await enquiry.save();
    await logAudit(req, 'UPDATE', 'Enquiry', enquiry._id.toString(), `Enquiry ${enquiry.name} -> ${enquiry.status}`);
    return sendSuccess(res, enquiry, 'Enquiry updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await Enquiry.findByIdAndDelete(req.params.id);
    if (!deleted) return next(new AppError('Enquiry not found', 404));
    await logAudit(req, 'DELETE', 'Enquiry', req.params.id, `Deleted enquiry ${deleted.name}`);
    return sendSuccess(res, { id: req.params.id }, 'Enquiry deleted');
  } catch (err) {
    next(err);
  }
}
