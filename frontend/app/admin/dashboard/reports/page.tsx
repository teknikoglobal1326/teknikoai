'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, downloadAuthorizedFile } from '@/services/api';

export default function AdminReportsPage() {
  const [reports, setReports] = useState<any | null>(null);

  useEffect(() => {
    apiRequest('/dashboard/reports').then((res) => setReports(res.data));
  }, []);

  return (
    <AdminShell
      title="Reports & Exports"
      subtitle="Live MongoDB breakdown of admissions, enquiries, and pending student fees"
      actions={
        <button
          type="button"
          onClick={() => downloadAuthorizedFile('/students/export/csv', 'students-report.csv')}
          className="btn-primary py-2"
        >
          <Download className="h-4 w-4" /> Export Student CSV
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="card border-[#dce8ff] p-5">
            <h2 className="text-[22px] font-bold text-[#102f68]">Admissions by Status</h2>
            <div className="mt-3 divide-y text-[14px]">
              {(reports?.admissionsByStatus || []).map((a: any) => (
                <div key={a._id} className="flex justify-between py-2">
                  <span>{a._id}</span>
                  <strong className="text-[#102f68]">{a.count}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="card border-[#dce8ff] p-5">
            <h2 className="text-[22px] font-bold text-[#102f68]">Enquiries by Status</h2>
            <div className="mt-3 divide-y text-[14px]">
              {(reports?.enquiriesByStatus || []).map((e: any) => (
                <div key={e._id} className="flex justify-between py-2">
                  <span>{e._id}</span>
                  <strong className="text-[#155eef]">{e.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card border-[#dce8ff] p-5">
          <h2 className="mb-3 text-[22px] font-bold text-[#102f68]">Pending Fee Balances Report</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
                <tr>
                  <th className="px-3 py-2">Student</th>
                  <th className="px-3 py-2">Course</th>
                  <th className="px-3 py-2">Payable</th>
                  <th className="px-3 py-2">Paid</th>
                  <th className="px-3 py-2">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(reports?.pendingFeesList || []).map((f: any) => (
                  <tr key={f._id}>
                    <td className="px-3 py-2 font-semibold">{f.student?.fullName} ({f.student?.enrollmentId})</td>
                    <td className="px-3 py-2">{f.course?.name}</td>
                    <td className="px-3 py-2">₹{f.totalPayable?.toLocaleString('en-IN')}</td>
                    <td className="px-3 py-2 text-emerald-700">₹{f.paidAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-3 py-2 font-bold text-red-600">₹{f.remainingBalance?.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
