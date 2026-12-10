import { NextFunction, Request, Response } from 'express';
import { Student } from '../models/Student';
import { Course } from '../models/Course';
import { Trainer } from '../models/Trainer';
import { Admission } from '../models/Admission';
import { Enquiry } from '../models/Enquiry';
import { Fee } from '../models/Fee';
import { Payment } from '../models/Payment';
import { Batch } from '../models/Batch';
import { Attendance } from '../models/Attendance';
import { AuditLog } from '../models/AuditLog';
import { sendSuccess } from '../utils/apiResponse';

export async function getDashboardAnalytics(_req: Request, res: Response, next: NextFunction) {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      totalStudents,
      activeStudents,
      totalCourses,
      totalTrainers,
      totalAdmissions,
      pendingAdmissions,
      totalEnquiries,
      todaysEnquiries,
      convertedEnquiries,
      feeAgg,
      upcomingBatches,
      recentRegistrations,
      recentActivities,
      monthlyRegistrations,
      monthlyAdmissions,
      courseDistribution,
      monthlyRevenue,
      attendanceOverview,
    ] = await Promise.all([
      Student.countDocuments({ status: { $ne: 'Archived' } }),
      Student.countDocuments({ status: 'Active' }),
      Course.countDocuments({ isActive: true }),
      Trainer.countDocuments({ status: 'Active' }),
      Admission.countDocuments(),
      Admission.countDocuments({ status: { $in: ['Pending', 'Under Review'] } }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ createdAt: { $gte: startOfToday } }),
      Enquiry.countDocuments({ status: 'Converted' }),
      Fee.aggregate([
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$paidAmount' },
            pendingFees: { $sum: '$remainingBalance' },
            totalPayable: { $sum: '$totalPayable' },
          },
        },
      ]),
      Batch.find({ status: { $in: ['Upcoming', 'Ongoing'] } })
        .populate('course', 'name')
        .populate('trainer', 'name')
        .sort({ startDate: 1 })
        .limit(5),
      Student.find({ status: { $ne: 'Archived' } })
        .populate('course', 'name')
        .sort({ createdAt: -1 })
        .limit(6),
      AuditLog.find().sort({ createdAt: -1 }).limit(10),
      Student.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Admission.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Student.aggregate([
        { $match: { course: { $ne: null }, status: { $ne: 'Archived' } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'courses',
            localField: '_id',
            foreignField: '_id',
            as: 'courseDoc',
          },
        },
        { $unwind: '$courseDoc' },
        { $project: { name: '$courseDoc.name', count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Payment.aggregate([
        { $match: { paymentDate: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$paymentDate' }, month: { $month: '$paymentDate' } },
            amount: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Attendance.aggregate([
        { $unwind: '$records' },
        { $group: { _id: '$records.status', count: { $sum: 1 } } },
      ]),
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formatMonthly = (arr: any[], key: 'count' | 'amount') =>
      arr.map((item) => ({
        label: `${monthNames[(item._id.month || 1) - 1]} ${item._id.year}`,
        value: item[key] || 0,
      }));

    const feeSummary = feeAgg[0] || { totalRevenue: 0, pendingFees: 0, totalPayable: 0 };
    const enquiryConversionRate = totalEnquiries > 0 ? Math.round((convertedEnquiries / totalEnquiries) * 100) : 0;

    return sendSuccess(
      res,
      {
        kpis: {
          totalStudents,
          activeStudents,
          totalCourses,
          totalTrainers,
          totalAdmissions,
          pendingAdmissions,
          totalEnquiries,
          todaysEnquiries,
          totalRevenue: feeSummary.totalRevenue,
          pendingFees: feeSummary.pendingFees,
          upcomingBatchesCount: upcomingBatches.length,
          enquiryConversionRate,
        },
        upcomingBatches,
        attendanceOverview,
        charts: {
          monthlyRegistrations: formatMonthly(monthlyRegistrations, 'count'),
          monthlyAdmissions: formatMonthly(monthlyAdmissions, 'count'),
          courseDistribution,
          monthlyRevenue: formatMonthly(monthlyRevenue, 'amount'),
          enquiryConversionRate,
          enquiryStats: {
            total: totalEnquiries,
            converted: convertedEnquiries,
            rate: enquiryConversionRate,
          },
        },
        recentRegistrations,
        recentActivities,
      },
      'Dashboard analytics fetched'
    );
  } catch (err) {
    next(err);
  }
}

export async function getReportsSummary(_req: Request, res: Response, next: NextFunction) {
  try {
    const [admissionsByStatus, enquiriesByStatus, pendingFeesList] = await Promise.all([
      Admission.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Fee.find({ remainingBalance: { $gt: 0 } })
        .populate('student', 'fullName enrollmentId phone email')
        .populate('course', 'name')
        .sort({ remainingBalance: -1 })
        .limit(50),
    ]);

    return sendSuccess(res, { admissionsByStatus, enquiriesByStatus, pendingFeesList }, 'Reports fetched');
  } catch (err) {
    next(err);
  }
}
