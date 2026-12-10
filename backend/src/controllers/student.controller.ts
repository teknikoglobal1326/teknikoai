import { NextFunction, Request, Response } from 'express';
import { Student } from '../models/Student';
import { Admission } from '../models/Admission';
import { Fee } from '../models/Fee';
import { Payment } from '../models/Payment';
import { Attendance } from '../models/Attendance';
import { Certificate } from '../models/Certificate';
import { Notification } from '../models/Notification';
import { Course } from '../models/Course';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex } from '../utils/slugify';
import { AuthRequest } from '../middleware/auth.middleware';
import { logAudit } from '../services/audit.service';

export async function listStudents(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'createdAt', -1);
    const query: Record<string, any> = {};

    if (req.query.course && req.query.course !== 'all') query.course = req.query.course;
    if (req.query.batch && req.query.batch !== 'all') query.batch = req.query.batch;
    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ fullName: regex }, { email: regex }, { phone: regex }, { enrollmentId: regex }];
    }

    const [students, total] = await Promise.all([
      Student.find(query)
        .populate('course', 'name slug fees discountedFees')
        .populate('batch', 'name code classTiming weekdays')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Student.countDocuments(query),
    ]);

    return sendSuccess(res, students, 'Students fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function getStudentProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await Student.findById(req.params.id)
      .populate('course')
      .populate({ path: 'batch', populate: { path: 'trainer', select: 'name email phone' } });
    if (!student) return next(new AppError('Student not found', 404));

    const [admissions, fees, payments, attendanceDocs, certificates] = await Promise.all([
      Admission.find({ $or: [{ convertedStudentId: student._id }, { email: student.email }] }).populate('course', 'name'),
      Fee.find({ student: student._id }).populate('course', 'name'),
      Payment.find({ student: student._id }).sort({ paymentDate: -1 }),
      Attendance.find({ 'records.student': student._id }).sort({ date: -1 }),
      Certificate.find({ student: student._id }).populate('course', 'name'),
    ]);

    const attendanceSummary = attendanceDocs.map((doc) => {
      const rec = doc.records.find((r) => r.student.toString() === student._id.toString());
      return { date: doc.date, status: rec?.status || 'Absent', remarks: rec?.remarks || '' };
    });

    return sendSuccess(
      res,
      { student, admissions, fees, payments, attendance: attendanceSummary, certificates },
      'Student profile fetched'
    );
  } catch (err) {
    next(err);
  }
}

export async function createStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const payload = { ...req.body };
    if (!payload.enrollmentId) {
      payload.enrollmentId = `CTI-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    }
    const student = await Student.create(payload);

    if (payload.course) {
      const courseDoc = await Course.findById(payload.course);
      if (courseDoc) {
        const feeAmount = courseDoc.discountedFees > 0 ? courseDoc.discountedFees : courseDoc.fees;
        await Fee.create({
          student: student._id,
          course: courseDoc._id,
          batch: payload.batch || undefined,
          courseFee: feeAmount,
          discount: 0,
          totalPayable: feeAmount,
          paidAmount: 0,
          remainingBalance: feeAmount,
          status: 'Pending',
        });
      }
    }

    await logAudit(req, 'CREATE', 'Student', student._id.toString(), `Created student ${student.enrollmentId}`);
    return sendSuccess(res, student, 'Student created', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return next(new AppError('Student not found', 404));
    await logAudit(req, 'UPDATE', 'Student', updated._id.toString(), `Updated student ${updated.enrollmentId}`);
    return sendSuccess(res, updated, 'Student updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteOrArchiveStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const hardDelete = req.query.permanent === 'true';
    if (hardDelete) {
      const deleted = await Student.findByIdAndDelete(req.params.id);
      if (!deleted) return next(new AppError('Student not found', 404));
      await logAudit(req, 'DELETE', 'Student', req.params.id, `Deleted student ${deleted.enrollmentId}`);
      return sendSuccess(res, { id: req.params.id }, 'Student deleted permanently');
    }

    const archived = await Student.findByIdAndUpdate(req.params.id, { status: 'Archived' }, { new: true });
    if (!archived) return next(new AppError('Student not found', 404));
    await logAudit(req, 'ARCHIVE', 'Student', req.params.id, `Archived student ${archived.enrollmentId}`);
    return sendSuccess(res, archived, 'Student archived');
  } catch (err) {
    next(err);
  }
}

export async function exportStudentsCsv(req: Request, res: Response, next: NextFunction) {
  try {
    const query: Record<string, any> = {};
    if (req.query.course && req.query.course !== 'all') query.course = req.query.course;
    if (req.query.batch && req.query.batch !== 'all') query.batch = req.query.batch;
    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;

    const students = await Student.find(query)
      .populate('course', 'name')
      .populate('batch', 'name code')
      .sort({ createdAt: -1 });

    const headers = ['Enrollment ID', 'Full Name', 'Email', 'Phone', 'Course', 'Batch', 'Status', 'Admission Date'];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = students.map((s: any) =>
      [
        s.enrollmentId,
        s.fullName,
        s.email,
        s.phone,
        s.course?.name || '',
        s.batch?.name || '',
        s.status,
        s.admissionDate ? new Date(s.admissionDate).toISOString().split('T')[0] : '',
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="students-export.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
}

export async function getMyStudentPortal(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(new AppError('Authentication required', 401));
    const student = await Student.findOne({
      $or: [{ userId: req.user._id }, { email: req.user.email }],
    })
      .populate('course')
      .populate({ path: 'batch', populate: { path: 'trainer', select: 'name email phone designation' } });

    if (!student) {
      return sendSuccess(
        res,
        {
          student: null,
          fees: [],
          payments: [],
          attendance: [],
          attendanceStats: { total: 0, present: 0, absent: 0, leave: 0, percentage: 0 },
          certificates: [],
          notifications: [],
        },
        'Student portal loaded'
      );
    }

    const [fees, payments, attendanceDocs, certificates, notifications] = await Promise.all([
      Fee.find({ student: student._id }).populate('course', 'name'),
      Payment.find({ student: student._id }).sort({ paymentDate: -1 }),
      Attendance.find({ 'records.student': student._id }).sort({ date: -1 }),
      Certificate.find({ student: student._id, status: 'Active' }).populate('course', 'name'),
      Notification.find({
        $or: [
          { recipientUser: req.user._id },
          { isBroadcastToStudents: true },
          { recipientRole: 'Student' },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(20),
    ]);

    let present = 0;
    let absent = 0;
    let leave = 0;
    const attendance = attendanceDocs.map((doc) => {
      const rec = doc.records.find((r) => r.student.toString() === student._id.toString());
      const status = rec?.status || 'Absent';
      if (status === 'Present') present += 1;
      else if (status === 'Leave') leave += 1;
      else absent += 1;
      return { _id: doc._id, date: doc.date, status, remarks: rec?.remarks || '' };
    });
    const total = attendance.length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

    return sendSuccess(
      res,
      {
        student,
        fees,
        payments,
        attendance,
        attendanceStats: { total, present, absent, leave, percentage },
        certificates,
        notifications,
      },
      'Student portal loaded'
    );
  } catch (err) {
    next(err);
  }
}
