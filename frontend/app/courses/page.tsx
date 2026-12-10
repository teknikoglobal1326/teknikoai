'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { CourseCard } from '@/components/public/CourseCard';
import { apiRequest } from '@/services/api';
import { Course, CourseCategory } from '@/types';

function CoursesContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCat);
  const [level, setLevel] = useState('all');
  const [mode, setMode] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<CourseCategory[]>('/categories', { skipAuth: true })
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: '12',
      sortBy,
      sortOrder,
    });
    if (search) params.set('search', search);
    if (category !== 'all') params.set('category', category);
    if (level !== 'all') params.set('level', level);
    if (mode !== 'all') params.set('mode', mode);

    apiRequest<Course[]>(`/courses?${params.toString()}`, { skipAuth: true })
      .then((res) => {
        setCourses(res.data || []);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, category, level, mode, sortBy, sortOrder, page]);

  return (
    <>
      <section
        className="py-12 text-white"
        style={{ background: 'linear-gradient(120deg, var(--color-primary, #102f68) 0%, var(--color-accent, #155eef) 100%)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-[28px] font-bold sm:text-[32px]">All Computer & IT Courses</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-blue-100">
            Industry-aligned programs designed with hands-on labs, live projects, and career support.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="card mb-8 border-[#dce8ff] bg-[#f5f8ff]/60 p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[#155eef]" />
              <input
                type="text"
                placeholder="Search courses..."
                className="input-field pl-9"
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
              />
            </div>
            <div className="md:col-span-3">
              <select
                className="input-field"
                value={category}
                onChange={(e) => {
                  setPage(1);
                  setCategory(e.target.value);
                }}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <select
                className="input-field"
                value={level}
                onChange={(e) => {
                  setPage(1);
                  setLevel(e.target.value);
                }}
              >
                <option value="all">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="md:col-span-1">
              <select
                className="input-field"
                value={mode}
                onChange={(e) => {
                  setPage(1);
                  setMode(e.target.value);
                }}
              >
                <option value="all">Mode</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <select
                className="input-field"
                value={`${sortBy}:${sortOrder}`}
                onChange={(e) => {
                  const [sb, so] = e.target.value.split(':');
                  setSortBy(sb);
                  setSortOrder(so);
                }}
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="fees:asc">Fees: Low to High</option>
                <option value="fees:desc">Fees: High to Low</option>
                <option value="name:asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="card p-12 text-center">
            <SlidersHorizontal className="mx-auto h-10 w-10 text-[#155eef]" />
            <h3 className="mt-3 text-[18px] font-bold text-[#102f68]">No matching courses found</h3>
            <p className="mt-1 text-[14px] text-slate-500">Try clearing your search or category filter.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPage(idx + 1)}
                    className={`rounded-lg px-3.5 py-2 text-[14px] font-semibold transition ${
                      page === idx + 1
                        ? 'bg-[#155eef] text-white shadow-sm'
                        : 'border border-slate-300 bg-white text-[#102f68] hover:border-[#155eef] hover:bg-[#eef4ff]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default function CoursesPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-16 text-center text-[14px] text-slate-500">Loading courses...</div>}>
        <CoursesContent />
      </Suspense>
    </PublicShell>
  );
}
