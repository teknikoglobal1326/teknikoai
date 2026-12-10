import React from 'react';
import Link from 'next/link';
import { Clock, Monitor, ArrowRight, Award } from 'lucide-react';
import { Course, CourseCategory } from '@/types';
import { resolveMediaUrl } from '@/services/api';

export function CourseCard({ course }: { course: Course }) {
  const categoryName =
    typeof course.category === 'object' && course.category
      ? (course.category as CourseCategory).name
      : 'Course';
  const effectiveFee = course.discountedFees > 0 ? course.discountedFees : course.fees;
  const hasDiscount = course.discountedFees > 0 && course.discountedFees < course.fees;

  return (
    <div className="card group flex flex-col overflow-hidden hover:-translate-y-1 hover:border-[#155eef]/40 hover:shadow-lg">
      <div className="relative h-44 w-full overflow-hidden bg-[#eef4ff]">
        {course.thumbnail ? (
          <img
            src={resolveMediaUrl(course.thumbnail)}
            alt={course.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center text-white"
            style={{ background: 'linear-gradient(135deg, #102f68, #155eef)' }}
          >
            <Award className="h-12 w-12 text-blue-200" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-[#102f68]/90 px-2.5 py-1 text-[12px] font-semibold text-white">
          {categoryName}
        </span>
        {course.isFeatured && (
          <span className="absolute right-3 top-3 rounded-full bg-[#155eef] px-2.5 py-1 text-[12px] font-semibold text-white shadow-sm">
            Popular
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-[12px] font-medium text-slate-500">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#155eef]" />
            {course.duration}
          </span>
          <span className="flex items-center gap-1.5">
            <Monitor className="h-3.5 w-3.5 text-[#102f68]" />
            {course.mode}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-[16px] font-bold leading-snug text-[#102f68] transition-colors group-hover:text-[#155eef]">
          <Link href={`/courses/${course.slug}`}>{course.name}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-[14px] leading-relaxed text-slate-600">{course.shortDescription}</p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <div>
            <span className="text-[18px] font-bold text-[#102f68]">
              ₹{effectiveFee.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <span className="ml-2 text-[12px] text-slate-400 line-through">
                ₹{course.fees.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#eef4ff] px-3 py-1.5 text-[14px] font-semibold text-[#155eef] transition hover:bg-[#155eef] hover:text-white"
          >
            Details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
