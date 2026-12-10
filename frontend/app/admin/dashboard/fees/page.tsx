'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, Download, Plus, Search, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, downloadAuthorizedFile } from '@/services/api';

export default function AdminFeesPage() {
  const [fees, setFees] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [payModal, setPayModal] = useState<any | null>(null);
  const [feeModal, setFeeModal] = useState(false);
  const [payForm, setPayForm] = useState({ amount: 0, paymentMode: 'UPI', transactionRef: '', notes: '' });
  const [feeForm, setFeeForm] = useState({ student: '', course: '', courseFee: 0, discount: 0 });
  const [msg, setMsg] = useState('');

  const loadData = useCallback(async () => {
    const params = new URLSearchParams({ limit: '50' });
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search) params.set('search', search);
    const [fRes, pRes, sRes, cRes] = await Promise.all([
      apiRequest<any[]>(`/fees?${params.toString()}`),
      apiRequest<any[]>('/payments?limit=25'),
      apiRequest<any[]>('/students?limit=50'),
      apiRequest<any[]>('/courses?limit=50'),
    ]);
    setFees(fRes.data || []);
    setPayments(pRes.data || []);
    setStudents(sRes.data || []);
    setCourses(cRes.data || []);
  }, [statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModal) return;
    const res = await apiRequest<any>('/payments', {
      method: 'POST',
      body: JSON.stringify({ feeId: payModal._id, ...payForm }),
    });
    setMsg(`Payment recorded! Receipt: ${res.data.payment.receiptNumber}`);
    setPayModal(null);
    await loadData();
  };

  const handleCreateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/fees', {
      method: 'POST',
      body: JSON.stringify({
        student: feeForm.student,
        course: feeForm.course,
        courseFee: Number(feeForm.courseFee),
        discount: Number(feeForm.discount),
      }),
    });
    setFeeModal(false);
    await loadData();
  };

  return (
    <AdminShell
      title="Fee & Payment Management"
      subtitle="Track student fee balances, record installments, and generate PDF receipts"
      actions={
        <button type="button" onClick={() => setFeeModal(true)} className="btn-primary py-2">
          <Plus className="h-4 w-4" /> Create Fee Record
        </button>
      }
    >
      {msg && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</div>}
      <div className="space-y-6">
        <div className="card p-4">
          <div className="mb-4 flex flex-wrap gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
              <input type="text" placeholder="Search student..." className="input-field py-2 pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="input-field max-w-xs py-2" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Payable</th>
                  <th className="px-4 py-3">Paid</th>
                  <th className="px-4 py-3">Balance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {fees.map((f) => (
                  <tr key={f._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#102f68]">{f.student?.fullName}</div>
                      <div className="text-[12px] text-slate-500">{f.student?.enrollmentId}</div>
                    </td>
                    <td className="px-4 py-3 text-[14px]">{f.course?.name}</td>
                    <td className="px-4 py-3 text-[14px] font-semibold">₹{f.totalPayable?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-[14px] font-semibold text-emerald-700">₹{f.paidAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-[14px] font-bold text-red-600">₹{f.remainingBalance?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                        f.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : f.status === 'Partial' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {f.remainingBalance > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayModal(f);
                            setPayForm({ amount: f.remainingBalance, paymentMode: 'UPI', transactionRef: '', notes: '' });
                          }}
                          className="btn-primary py-1.5"
                        >
                          <CreditCard className="h-4 w-4" /> Record Payment
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-[16px] font-bold text-[#102f68]">Recent Payment Receipts</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
                <tr>
                  <th className="px-3 py-2">Receipt No</th>
                  <th className="px-3 py-2">Student</th>
                  <th className="px-3 py-2">Amount</th>
                  <th className="px-3 py-2">Mode</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-3 py-2 font-bold text-[#102f68]">{p.receiptNumber}</td>
                    <td className="px-3 py-2">{p.student?.fullName}</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">₹{p.amount?.toLocaleString('en-IN')}</td>
                    <td className="px-3 py-2">{p.paymentMode}</td>
                    <td className="px-3 py-2">{new Date(p.paymentDate).toLocaleDateString('en-IN')}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => downloadAuthorizedFile(`/payments/${p._id}/receipt`, `receipt-${p.receiptNumber}.pdf`)}
                        className="inline-flex items-center gap-1 font-semibold text-[#155eef] hover:underline"
                      >
                        <Download className="h-4 w-4" /> Receipt PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Record Fee Payment</h2>
              <button type="button" onClick={() => setPayModal(null)}><X className="h-5 w-5" /></button>
            </div>
            <p className="mb-3 text-xs text-slate-600">
              Student: <strong>{payModal.student?.fullName}</strong> | Remaining: <strong className="text-red-600">₹{payModal.remainingBalance}</strong>
            </p>
            <form onSubmit={handleRecordPayment} className="space-y-3">
              <input type="number" required min={1} max={payModal.remainingBalance} placeholder="Amount" className="input-field" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} />
              <select className="input-field" value={payForm.paymentMode} onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
                <option value="Cheque">Cheque</option>
              </select>
              <input type="text" placeholder="Transaction Reference" className="input-field" value={payForm.transactionRef} onChange={(e) => setPayForm({ ...payForm, transactionRef: e.target.value })} />
              <input type="text" placeholder="Notes" className="input-field" value={payForm.notes} onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })} />
              <button type="submit" className="btn-primary w-full">Save Payment & Generate Receipt</button>
            </form>
          </div>
        </div>
      )}

      {feeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-[22px] font-bold text-[#102f68]">Create Fee Record</h2>
              <button type="button" onClick={() => setFeeModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCreateFee} className="space-y-3">
              <select required className="input-field" value={feeForm.student} onChange={(e) => setFeeForm({ ...feeForm, student: e.target.value })}>
                <option value="">Select Student</option>
                {students.map((s) => <option key={s._id} value={s._id}>{s.fullName} ({s.enrollmentId})</option>)}
              </select>
              <select
                required
                className="input-field"
                value={feeForm.course}
                onChange={(e) => {
                  const c = courses.find((x) => x._id === e.target.value);
                  setFeeForm({ ...feeForm, course: e.target.value, courseFee: c ? (c.discountedFees > 0 ? c.discountedFees : c.fees) : 0 });
                }}
              >
                <option value="">Select Course</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              <input type="number" required placeholder="Course Fee (INR)" className="input-field" value={feeForm.courseFee} onChange={(e) => setFeeForm({ ...feeForm, courseFee: Number(e.target.value) })} />
              <input type="number" min={0} placeholder="Discount (INR)" className="input-field" value={feeForm.discount} onChange={(e) => setFeeForm({ ...feeForm, discount: Number(e.target.value) })} />
              <button type="submit" className="btn-primary w-full">Save Fee Record</button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
