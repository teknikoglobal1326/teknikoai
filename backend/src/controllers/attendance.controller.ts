import { NextFunction, Request, Response } from 'express';
import { Attendance } from '../models/Attendance';
import { Batch } from '../models/Batch';
import { Student } from '../models/Student';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/auth.middleware';
import { logAudit } from '../services/audit.service';

function normalizeDate(input: string | Date): Date {
  const d = new Date(input);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export async function getBatchAttendanceByDate(req: Request, res: Response, next: NextFunction) {
  try {
    const { batchId, date } = req.query;
    if (!batchId || !date) {
      return next(new AppError('batchId and date are required', 400));
    }

    const batch = await Batch.findById(batchId).populate('course', 'name');
    if (!batch) return next(new AppError('Batch not found', 404));

    const students = await Student.find({ batch: batchId, status: { $ne: 'Archived' } })
      .select('fullName enrollmentId email phone')
      .sort({ fullName: 1 });

    const normalizedDate = normalizeDate(String(date));
    const existing = await Attendance.findOne({ batch: batchId, date: normalizedDate });

    const recordMap = new Map(
      (existing?.records || []).map((r) => [r.student.toString(), { status: r.status, remarks: r.remarks || '' }])
    );

    const rows = students.map((s) => ({
      student: s,
      status: recordMap.get(s._id.toString())?.status || 'Present',
      remarks: recordMap.get(s._id.toString())?.remarks || '',
    }));

    return sendSuccess(res, { batch, date: normalizedDate, existingId: existing?._id || null, rows }, 'Attendance sheet loaded');
  } catch (err) {
    next(err);
  }
}

export async function markOrUpdateAttendance(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { batchId, date, records } = req.body;
    if (!batchId || !date || !Array.isArray(records)) {
      return next(new AppError('batchId, date, and records array are required', 400));
    }

    const batch = await Batch.findById(batchId);
    if (!batch) return next(new AppError('Batch not found', 404));

    const normalizedDate = normalizeDate(date);
    const doc = await Attendance.findOneAndUpdate(
      { batch: batch._id, date: normalizedDate },
      {
        batch: batch._id,
        course: batch.course,
        date: normalizedDate,
        markedBy: req.user!._id,
        records,
      },
      { upsert: true, new: true, runValidators: true }
    );

    await logAudit(req, 'MARK_ATTENDANCE', 'Attendance', doc._id.toString(), `Marked attendance for batch ${batch.code}`);
    return sendSuccess(res, doc, 'Attendance saved successfully');
  } catch (err) {
    next(err);
  }
}

export async function getAttendanceHistoryAndReport(req: Request, res: Response, next: NextFunction) {
  try {
    const query: Record<string, any> = {};
    if (req.query.batchId && req.query.batchId !== 'all') query.batch = req.query.batchId;

    const docs = await Attendance.find(query)
      .populate('batch', 'name code')
      .populate('course', 'name')
      .populate('records.student', 'fullName enrollmentId')
      .sort({ date: -1 })
      .limit(100);

    // Aggregate per-student attendance percentages
    const studentMap = new Map<
      string,
      { studentId: string; fullName: string; enrollmentId: string; total: number; present: number; absent: number; leave: number }
    >();

    for (const doc of docs) {
      for (const rec of doc.records as any[]) {
        if (!rec.student) continue;
        const sid = rec.student._id.toString();
        const curr = studentMap.get(sid) || {
          studentId: sid,
          fullName: rec.student.fullName,
          enrollmentId: rec.student.enrollmentId,
          total: 0,
          present: 0,
          absent: 0,
          leave: 0,
        };
        curr.total += 1;
        if (rec.status === 'Present') curr.present += 1;
        else if (rec.status === 'Leave') curr.leave += 1;
        else curr.absent += 1;
        studentMap.set(sid, curr);
      }
    }

    const studentReport = Array.from(studentMap.values()).map((s) => ({
      ...s,
      percentage: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0,
    }));

    return sendSuccess(res, { history: docs, studentReport }, 'Attendance report fetched');
  } catch (err) {
    next(err);
  }
}
