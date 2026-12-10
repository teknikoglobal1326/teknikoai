import { NextFunction, Request, Response } from 'express';
import { Admission } from '../models/Admission';
import { Student } from '../models/Student';
import { User } from '../models/User';
import { Role } from '../models/Role';
import { Course } from '../models/Course';
import { Batch } from '../models/Batch';
import { Fee } from '../models/Fee';
import { Notification } from '../models/Notification';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex } from '../utils/slugify';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendAdmissionConfirmationEmail } from '../services/email.service';
import { logAudit } from '../services/audit.service';

export async function submitAdmission(req: Request, res: Response, next: NextFunction) {
  try {
    const applicationNumber = `ADM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const admission = await Admission.create({
      ...req.body,
      applicationNumber,
      status: 'Pending',
    });

    await Notification.create({
      recipientRole: 'Admin',
      title: 'New Admission Application',
      message: `${admission.studentName} applied for admission (${applicationNumber}).`,
      type: 'info',
      link: '/admin/dashboard/admissions',
    });

    return sendSuccess(res, admission, 'Admission application submitted successfully', 201);
  } catch (err) {
    next(err);
  }
}

export async function listAdmissions(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'createdAt', -1);
    const query: Record<string, any> = {};

    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    if (req.query.course && req.query.course !== 'all') query.course = req.query.course;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [
        { studentName: regex },
        { email: regex },
        { phone: regex },
        { applicationNumber: regex },
      ];
    }

    const [items, total] = await Promise.all([
      Admission.find(query)
        .populate('course', 'name slug fees discountedFees')
        .populate('preferredBatch', 'name code classTiming')
        .populate('assignedBatch', 'name code classTiming')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Admission.countDocuments(query),
    ]);

    return sendSuccess(res, items, 'Admissions fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function updateAdmissionStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { status, internalNotes, assignedBatch } = req.body;
    const admission = await Admission.findById(req.params.id);
    if (!admission) return next(new AppError('Admission application not found', 404));

    if (status) admission.status = status;
    if (internalNotes !== undefined) admission.internalNotes = internalNotes;
    if (assignedBatch) admission.assignedBatch = assignedBatch;
    admission.reviewedBy = req.user?._id;
    admission.reviewedAt = new Date();
    await admission.save();

    await logAudit(req, 'UPDATE_STATUS', 'Admission', admission._id.toString(), `Admission ${admission.applicationNumber} -> ${admission.status}`);
    return sendSuccess(res, admission, 'Admission updated');
  } catch (err) {
    next(err);
  }
}

export async function convertAdmissionToStudent(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { assignedBatch, discount = 0, internalNotes } = req.body;
    const admission = await Admission.findById(req.params.id);
    if (!admission) return next(new AppError('Admission not found', 404));

    if (admission.convertedStudentId) {
      return next(new AppError('This admission has already been converted to a student record', 400));
    }

    const courseDoc = await Course.findById(admission.course);
    if (!courseDoc) return next(new AppError('Selected course no longer exists', 404));

    const batchId = assignedBatch || admission.assignedBatch || admission.preferredBatch;
    const batchDoc = batchId ? await Batch.findById(batchId) : null;

    // Ensure student user exists or create one with default temporary password
    let user = await User.findOne({ email: admission.email.toLowerCase() });
    if (!user) {
      const studentRole = await Role.findOne({ name: 'Student' });
      user = await User.create({
        name: admission.studentName,
        email: admission.email.toLowerCase(),
        password: `Student@${admission.phone.slice(-4) || '1234'}`,
        phone: admission.phone,
        role: 'Student',
        roleRef: studentRole?._id,
      });
    }

    const enrollmentId = `CTI-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const student = await Student.create({
      userId: user._id,
      enrollmentId,
      fullName: admission.studentName,
      email: admission.email.toLowerCase(),
      phone: admission.phone,
      address: admission.address,
      qualification: admission.qualification,
      course: courseDoc._id,
      batch: batchDoc?._id,
      admissionDate: new Date(),
      status: 'Active',
    });

    const baseFee = courseDoc.discountedFees > 0 ? courseDoc.discountedFees : courseDoc.fees;
    const safeDiscount = Math.max(0, Number(discount) || 0);
    const totalPayable = Math.max(0, baseFee - safeDiscount);

    await Fee.create({
      student: student._id,
      course: courseDoc._id,
      batch: batchDoc?._id,
      courseFee: baseFee,
      discount: safeDiscount,
      totalPayable,
      paidAmount: 0,
      remainingBalance: totalPayable,
      status: 'Pending',
    });

    admission.status = 'Enrolled';
    admission.enrollmentId = enrollmentId;
    admission.convertedStudentId = student._id;
    if (batchDoc) admission.assignedBatch = batchDoc._id;
    if (internalNotes !== undefined) admission.internalNotes = internalNotes;
    admission.reviewedBy = req.user?._id;
    admission.reviewedAt = new Date();
    await admission.save();

    await Notification.create({
      recipientUser: user._id,
      title: 'Welcome to Your New Course!',
      message: `Your admission for ${courseDoc.name} is confirmed. Enrollment ID: ${enrollmentId}.`,
      type: 'success',
      link: '/student/dashboard',
    });

    const emailResult = await sendAdmissionConfirmationEmail({
      to: admission.email,
      studentName: admission.studentName,
      enrollmentId,
      courseName: courseDoc.name,
      batchName: batchDoc?.name,
    });

    await logAudit(
      req,
      'CONVERT_ADMISSION',
      'Admission',
      admission._id.toString(),
      `Converted ${admission.applicationNumber} to Student ${enrollmentId}`
    );

    return sendSuccess(res, { admission, student, emailResult }, 'Admission approved and converted to student record');
  } catch (err) {
    next(err);
  }
}
