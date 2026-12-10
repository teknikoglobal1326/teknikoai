'use client';

import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { useSettings } from '@/context/SettingsContext';
import { apiRequest } from '@/services/api';

export default function ContactPage() {
  const { settings } = useSettings();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess('');
    setError('');
    try {
      await apiRequest('/contact', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify(form),
      });
      setSuccess('Your message has been received! Our support desk will reply promptly.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicShell>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold sm:text-[32px]">Contact Us</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Visit our campus, schedule a free lab tour, or message our admissions counselors.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-5 lg:col-span-5">
          <div className="card space-y-5 p-6">
            <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">Campus Details</h2>
            <div className="flex items-start gap-3 text-[14px] text-slate-700">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#155eef]" />
              <div>
                <div className="font-semibold text-[#102f68]">Address</div>
                <div>{settings.address}</div>
                {settings.mapUrl && (
                  <a href={settings.mapUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[12px] font-semibold text-[#155eef] hover:underline">
                    Open in Google Maps →
                  </a>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3 text-[14px] text-slate-700">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#155eef]" />
              <div>
                <div className="font-semibold text-[#102f68]">Phone & WhatsApp</div>
                <div>{settings.phone}</div>
              </div>
            </div>
            <div className="flex items-start gap-3 text-[14px] text-slate-700">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#155eef]" />
              <div>
                <div className="font-semibold text-[#102f68]">Email</div>
                <div>{settings.email}</div>
              </div>
            </div>
            <div className="flex items-start gap-3 text-[14px] text-slate-700">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#155eef]" />
              <div>
                <div className="font-semibold text-[#102f68]">Opening Hours</div>
                <div>{settings.openingHours}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="card p-6 sm:p-8">
            <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">Send Us a Message</h2>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {success && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[14px] text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> {success}
                </div>
              )}
              {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[14px] text-red-700">{error}</div>}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Full Name *</label>
                  <input type="text" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Email *</label>
                  <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Phone</label>
                  <input type="tel" className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-slate-700">Subject *</label>
                  <input type="text" required className="input-field" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-slate-700">Message *</label>
                <textarea rows={4} required className="input-field" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" /> {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
