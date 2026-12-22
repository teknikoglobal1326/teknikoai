'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, CheckCircle2, Clock, GraduationCap, Monitor, ShieldCheck } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { QuickEnquiryForm } from '@/components/public/QuickEnquiryForm';
import { apiRequest, resolveMediaUrl } from '@/services/api';
import { Course, CourseCategory } from '@/types';
import styles from './CourseDetail.module.css';

export default function CourseDetailPage({ params }: { params: { slug: string } }) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const layoutRef = useRef<HTMLDivElement>(null);

  // Match the real navbar height, including the top contact strip.
  useEffect(() => {
    const layout = layoutRef.current;
    const header = layout?.closest('main')?.parentElement?.querySelector('header');
    if (!layout || !header) return;

    const updateOffset = () => {
      const stickyTop = Number.parseFloat(window.getComputedStyle(header).top) || 0;
      const offset = Math.ceil(header.getBoundingClientRect().height + Math.max(stickyTop, 0) + 16);
      layout.style.setProperty('--course-sidebar-top', `${offset}px`);
    };

    updateOffset();
    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateOffset)
      : null;
    observer?.observe(header);
    window.addEventListener('resize', updateOffset);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, [course?._id, loading]);

  useEffect(() => {
    apiRequest<Course>(`/courses/${params.slug}`, { skipAuth: true })
      .then((res) => setCourse(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 py-16">
          <div className="h-64 rounded-2xl bg-[#eef4ff]" />
          <div className="h-80 rounded-2xl bg-slate-100" />
        </div>
      </PublicShell>
    );
  }

  if (!course) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-[28px] font-bold text-[#102f68] sm:text-[32px]">Course Not Found</h1>
          <Link href="/courses" className="btn-navy mt-4">Browse All Courses</Link>
        </div>
      </PublicShell>
    );
  }

  const categoryName =
    typeof course.category === 'object' && course.category
      ? (course.category as CourseCategory).name
      : 'Course';
  const effectiveFee = course.discountedFees > 0 ? course.discountedFees : course.fees;

  return (
    <PublicShell>
      <div ref={layoutRef} className={`${styles.layout} mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12`}>
        <section className={`${styles.heading} min-w-0 text-white`}>
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold text-blue-100">
            {categoryName}
          </span>
          <h1 className="mt-3 text-[28px] font-bold leading-tight sm:text-[32px]">{course.name}</h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-blue-100">{course.shortDescription}</p>
          <div className="mt-6 flex flex-wrap gap-5 text-[14px] text-blue-100">
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#93b6ff]" /> {course.duration}</span>
            <span className="flex items-center gap-1.5"><Monitor className="h-4 w-4 text-[#93b6ff]" /> {course.mode}</span>
            <span className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4 text-[#93b6ff]" /> {course.level}</span>
          </div>
        </section>

        <aside className={styles.sidebar} aria-label="Course admission and counseling">
          <div className={`${styles.stickyCard} card p-5 sm:p-6`}>
            <div className="min-w-0">
              <div className="text-[12px] font-bold uppercase text-[#155eef]">Course Program Fee</div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-[28px] font-extrabold text-[#102f68]">₹{effectiveFee.toLocaleString('en-IN')}</span>
                {course.discountedFees > 0 && course.discountedFees < course.fees && (
                  <span className="text-[14px] text-slate-400 line-through">₹{course.fees.toLocaleString('en-IN')}</span>
                )}
              </div>
              <p className="mt-2 text-[12px] text-slate-600">{course.certificationInfo}</p>
              <Link href={`/admission?course=${course._id}`} className="btn-primary mt-5 w-full">
                Apply for Admission <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className={styles.counseling}>
              <h2 className="mb-3 text-[18px] font-bold text-[#102f68]">Enquire About This Course</h2>
              <QuickEnquiryForm key={course._id} defaultCourseId={course._id} source={`Course: ${course.name}`} />
            </div>
          </div>
        </aside>

        <div className={`${styles.content} min-w-0 space-y-8`}>
          {course.thumbnail && (
            <img src={resolveMediaUrl(course.thumbnail)} alt={course.name} className="block h-auto max-h-[420px] w-full rounded-2xl object-contain object-center shadow-sm" />
          )}

          <div className="card p-6">
            <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">Program Overview</h2>
            <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-slate-700">{course.fullDescription}</p>
          </div>

          {course.learningOutcomes && course.learningOutcomes.length > 0 && (
            <div className="card p-6">
              <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">What You Will Achieve</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {course.learningOutcomes.map((out, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-[14px] text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#155eef]" />
                    <span>{out}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card p-6">
            <h2 className="text-[22px] font-bold text-[#102f68] sm:text-[24px]">Course Syllabus & Modules</h2>
            <div className="mt-4 space-y-4">
              {(course.modules && course.modules.length > 0
                ? course.modules
                : (course.syllabus || []).map((s) => ({ title: s, duration: '', topics: [] }))
              ).map((mod, idx) => (
                <div key={idx} className="rounded-lg border border-[#dce8ff] bg-[#f5f8ff] p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-bold text-[#102f68]">{mod.title}</h3>
                    {mod.duration && <span className="text-[12px] font-semibold text-[#155eef]">{mod.duration}</span>}
                  </div>
                  {mod.topics && mod.topics.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] text-slate-600">
                      {mod.topics.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="card p-5">
              <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#102f68]">
                <Award className="h-4 w-4 text-[#155eef]" /> Eligibility
              </h3>
              <p className="mt-2 text-[14px] text-slate-600">{course.eligibility}</p>
            </div>
            <div className="card p-5">
              <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#102f68]">
                <ShieldCheck className="h-4 w-4 text-[#155eef]" /> Certification
              </h3>
              <p className="mt-2 text-[14px] text-slate-600">{course.certificationInfo}</p>
            </div>
          </div>

          {course.trainer && typeof course.trainer === 'object' && (
            <div className="card p-6">
              <h3 className="text-[16px] font-bold uppercase tracking-wider text-[#102f68]">Lead Trainer</h3>
              <div className="mt-4 flex items-center gap-3.5">
                <img
                  src={resolveMediaUrl(course.trainer.photo) || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80'}
                  alt={course.trainer.name}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-[#eef4ff]"
                />
                <div>
                  <div className="text-[16px] font-bold text-[#102f68]">{course.trainer.name}</div>
                  <div className="text-[12px] font-semibold text-[#155eef]">{course.trainer.designation}</div>
                  <div className="text-[12px] text-slate-500">{course.trainer.experience}</div>
                </div>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-slate-600">{course.trainer.bio}</p>
            </div>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
