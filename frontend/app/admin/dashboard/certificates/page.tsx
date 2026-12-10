'use client';

import React, { useEffect, useState } from 'react';
import { Award, Download, Plus, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, downloadAuthorizedFile } from '@/services/api';

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: '',
    courseId: '',
    completionDate: new Date().toISOString().split('T')[0],
    grade: 'A+',
    templateName: 'Classic Navy Gold',
    signatoryName: 'Dr. Rajesh Sharma',
    signatoryTitle: 'Director & Principal',
  });

  const loadData = async () => {
    const [certRes, sRes, cRes] = await Promise.all([
      apiRequest<any[]>('/certificates?limit=50'),
      apiRequest<any[]>('/students?limit=50'),
      apiRequest<any[]>('/courses?limit=50'),
    ]);
    setCerts(certRes.data || []);
    setStudents(sRes.data || []);
    setCourses(cRes.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/certificates', {
      method: 'POST',
      body: JSON.stringify({
        studentId: form.studentId,
        courseId: form.courseId,
        completionDate: form.completionDate,
        grade: form.grade,
        templateName: form.templateName,
        templateConfig: {
          signatoryName: form.signatoryName,
          signatoryTitle: form.signatoryTitle,
        },
      }),
    });
    setModalOpen(false);
    await loadData();
  };

  return (
    <AdminShell
      title="Certificate Management"
      subtitle="Generate verifiable student certificates and export print-ready PDFs"
      actions={
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary py-2">
          <Plus className="h-4 w-4" /> Issue Certificate
        </button>
      }
    >
      <div className="card overflow-x-auto border-[#dce8ff] p-4">
        <table className="w-full text-left text-[14px]">
          <thead className="border-b border-[#dce8ff] bg-[#f5f8ff] text-[12px] uppercase text-[#102f68]">
            <tr>
              <th className="px-4 py-3">Certificate No</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Grade</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {certs.map((c) => (
              <tr key={c._id} className="hover:bg-[#f5f8ff]/60">
                <td className="px-4 py-3 text-[12px] font-bold text-[#102f68]">{c.certificateNumber}</td>
                <td className="px-4 py-3 font-medium">{c.studentName}</td>
                <td className="px-4 py-3 text-[14px]">{c.courseName}</td>
                <td className="px-4 py-3 text-[14px] font-bold text-[#155eef]">{c.grade}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/certificates/${c._id}`, {
                        method: 'PUT',
                        body: JSON.stringify({ status: c.status === 'Active' ? 'Revoked' : 'Active' }),
                      });
                      await loadData();
                    }}
                    className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${c.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}
                  >
                    {c.status}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => downloadAuthorizedFile(`/certificates/${c._id}/pdf`, `certificate-${c.certificateNumber}.pdf`)}
                    className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#102f68] hover:text-[#155eef]"
                  >
                    <Download className="h-4 w-4" /> PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#102f68]">
                <Award className="h-5 w-5 text-[#155eef]" /> Issue New Certificate
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleGenerate} className="space-y-3">
              <select required className="input-field" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                <option value="">Select Student</option>
                {students.map((s) => <option key={s._id} value={s._id}>{s.fullName} ({s.enrollmentId})</option>)}
              </select>
              <select required className="input-field" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                <option value="">Select Course</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" required className="input-field" value={form.completionDate} onChange={(e) => setForm({ ...form, completionDate: e.target.value })} />
                <input type="text" required placeholder="Grade (A+, A, Distinction)" className="input-field" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} />
              </div>
              <input type="text" placeholder="Template Name" className="input-field" value={form.templateName} onChange={(e) => setForm({ ...form, templateName: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Signatory Name" className="input-field" value={form.signatoryName} onChange={(e) => setForm({ ...form, signatoryName: e.target.value })} />
                <input type="text" placeholder="Signatory Title" className="input-field" value={form.signatoryTitle} onChange={(e) => setForm({ ...form, signatoryTitle: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary w-full">Generate Certificate</button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
