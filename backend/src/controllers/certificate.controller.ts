import { NextFunction, Request, Response } from 'express';
import { Certificate } from '../models/Certificate';
import { Student } from '../models/Student';
import { Course } from '../models/Course';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex } from '../utils/slugify';
import { AuthRequest } from '../middleware/auth.middleware';
import { streamCertificatePdf } from '../services/pdf.service';
import { logAudit } from '../services/audit.service';

export async function listCertificates(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'issueDate', -1);
    const query: Record<string, any> = {};

    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ certificateNumber: regex }, { studentName: regex }, { courseName: regex }];
    }

    const [items, total] = await Promise.all([
      Certificate.find(query)
        .populate('student', 'enrollmentId email phone')
        .populate('course', 'name duration')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Certificate.countDocuments(query),
    ]);

    return sendSuccess(res, items, 'Certificates fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function generateCertificate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { studentId, courseId, completionDate, grade, templateName, templateConfig } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return next(new AppError('Student not found', 404));

    const course = await Course.findById(courseId || student.course);
    if (!course) return next(new AppError('Course not found', 404));

    const certificateNumber = `CERT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const cert = await Certificate.create({
      certificateNumber,
      student: student._id,
      studentName: req.body.studentName || student.fullName,
      course: course._id,
      courseName: req.body.courseName || course.name,
      completionDate: completionDate ? new Date(completionDate) : new Date(),
      issueDate: new Date(),
      grade: grade || 'A+',
      templateName: templateName || 'Classic Navy Orange',
      templateConfig: templateConfig || {},
      status: 'Active',
      issuedBy: req.user?._id,
    });

    await logAudit(req, 'ISSUE_CERTIFICATE', 'Certificate', cert._id.toString(), `Issued ${certificateNumber} to ${cert.studentName}`);
    return sendSuccess(res, cert, 'Certificate generated successfully', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateCertificateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await Certificate.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, grade: req.body.grade },
      { new: true, runValidators: true }
    );
    if (!updated) return next(new AppError('Certificate not found', 404));
    await logAudit(req, 'UPDATE', 'Certificate', updated._id.toString(), `Updated ${updated.certificateNumber} -> ${updated.status}`);
    return sendSuccess(res, updated, 'Certificate updated');
  } catch (err) {
    next(err);
  }
}

export async function verifyCertificatePublic(req: Request, res: Response, next: NextFunction) {
  try {
    const code = String(req.params.certificateNumber || '').trim().toUpperCase();
    const cert = await Certificate.findOne({ certificateNumber: code })
      .populate('student', 'enrollmentId photo')
      .populate('course', 'name duration level');
    if (!cert) {
      return next(new AppError('No certificate found matching this certificate number', 404));
    }
    return sendSuccess(res, cert, 'Certificate verified');
  } catch (err) {
    next(err);
  }
}

export async function downloadCertificatePdf(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cert = await Certificate.findById(req.params.id).populate('student', 'userId email');
    if (!cert) return next(new AppError('Certificate not found', 404));

    const settings = await WebsiteSettings.findOne();
    streamCertificatePdf(res, {
      instituteName: settings?.siteName || 'ApexTech Computer Institute',
      certificateNumber: cert.certificateNumber,
      studentName: cert.studentName,
      courseName: cert.courseName,
      completionDate: cert.completionDate,
      issueDate: cert.issueDate,
      grade: cert.grade,
      title: cert.templateConfig?.title || 'Certificate of Completion',
      subtitle: cert.templateConfig?.subtitle || 'This is to proudly certify that',
      signatoryName: cert.templateConfig?.signatoryName || 'Dr. Rajesh Sharma',
      signatoryTitle: cert.templateConfig?.signatoryTitle || 'Director & Principal',
      accentColor: cert.templateConfig?.accentColor || '#f97316',
    });
  } catch (err) {
    next(err);
  }
}
