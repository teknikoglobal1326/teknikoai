import { NextFunction, Request, Response } from 'express';
import { Fee } from '../models/Fee';
import { Payment } from '../models/Payment';
import { Student } from '../models/Student';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { AuthRequest } from '../middleware/auth.middleware';
import { streamPaymentReceiptPdf } from '../services/pdf.service';
import { logAudit } from '../services/audit.service';

export async function listFees(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'createdAt', -1);
    const query: Record<string, any> = {};

    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    if (req.query.course && req.query.course !== 'all') query.course = req.query.course;
    if (req.query.student) query.student = req.query.student;

    if (search) {
      const students = await Student.find({
        $or: [
          { fullName: new RegExp(search, 'i') },
          { enrollmentId: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
        ],
      }).select('_id');
      query.student = { $in: students.map((s) => s._id) };
    }

    const [fees, total] = await Promise.all([
      Fee.find(query)
        .populate('student', 'fullName enrollmentId email phone')
        .populate('course', 'name slug')
        .populate('batch', 'name code')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Fee.countDocuments(query),
    ]);

    return sendSuccess(res, fees, 'Fees fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdateFee(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (id) {
      const fee = await Fee.findById(id);
      if (!fee) return next(new AppError('Fee record not found', 404));
      Object.assign(fee, req.body);
      await fee.save();
      await logAudit(req, 'UPDATE', 'Fee', fee._id.toString(), 'Updated fee structure');
      return sendSuccess(res, fee, 'Fee updated');
    }

    const fee = await Fee.create(req.body);
    await logAudit(req, 'CREATE', 'Fee', fee._id.toString(), 'Created fee record');
    return sendSuccess(res, fee, 'Fee created', 201);
  } catch (err) {
    next(err);
  }
}

export async function recordPayment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { feeId, amount, paymentDate, paymentMode, transactionRef, notes } = req.body;
    const numAmount = Number(amount);
    if (!feeId || isNaN(numAmount) || numAmount <= 0) {
      return next(new AppError('Valid feeId and positive payment amount are required', 400));
    }

    const fee = await Fee.findById(feeId);
    if (!fee) return next(new AppError('Fee record not found', 404));

    if (numAmount > fee.remainingBalance) {
      return next(new AppError(`Payment exceeds remaining balance of ${fee.remainingBalance}`, 400));
    }

    const receiptNumber = `RCPT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const payment = await Payment.create({
      fee: fee._id,
      student: fee.student,
      amount: numAmount,
      paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
      paymentMode: paymentMode || 'Cash',
      transactionRef: transactionRef || '',
      receiptNumber,
      notes: notes || '',
      recordedBy: req.user?._id,
    });

    fee.paidAmount += numAmount;
    await fee.save();

    await logAudit(req, 'RECORD_PAYMENT', 'Payment', payment._id.toString(), `Recorded INR ${numAmount} (${receiptNumber})`);
    return sendSuccess(res, { payment, fee }, 'Payment recorded successfully', 201);
  } catch (err) {
    next(err);
  }
}

export async function listPayments(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, sort } = parseQueryOptions(req, 'paymentDate', -1);
    const query: Record<string, any> = {};
    if (req.query.student) query.student = req.query.student;
    if (req.query.fee) query.fee = req.query.fee;

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('student', 'fullName enrollmentId email phone')
        .populate({ path: 'fee', populate: { path: 'course', select: 'name' } })
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(query),
    ]);

    return sendSuccess(res, payments, 'Payments fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function downloadPaymentReceipt(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('student', 'fullName enrollmentId email userId')
      .populate({ path: 'fee', populate: { path: 'course', select: 'name' } });
    if (!payment) return next(new AppError('Payment receipt not found', 404));

    const studentObj = payment.student as any;
    const feeObj = payment.fee as any;

    if (
      req.user?.role === 'Student' &&
      studentObj?.userId?.toString() !== req.user._id.toString() &&
      studentObj?.email !== req.user.email
    ) {
      return next(new AppError('Forbidden: you can only download your own payment receipts', 403));
    }

    const settings = await WebsiteSettings.findOne();

    streamPaymentReceiptPdf(res, {
      instituteName: settings?.siteName || 'ApexTech Computer Institute',
      instituteAddress: settings?.address || 'Tech Park Plaza',
      institutePhone: settings?.phone || '',
      instituteEmail: settings?.email || '',
      receiptNumber: payment.receiptNumber,
      paymentDate: payment.paymentDate,
      studentName: studentObj?.fullName || 'Student',
      enrollmentId: studentObj?.enrollmentId || 'N/A',
      courseName: feeObj?.course?.name || 'Course Fee',
      paymentMode: payment.paymentMode,
      transactionRef: payment.transactionRef,
      amountPaid: payment.amount,
      totalPayable: feeObj?.totalPayable || payment.amount,
      totalPaidToDate: feeObj?.paidAmount || payment.amount,
      remainingBalance: feeObj?.remainingBalance ?? 0,
    });
  } catch (err) {
    next(err);
  }
}
