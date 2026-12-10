'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Code2,
  MapPin,
  MonitorPlay,
  Play,
  Quote,
  Send,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { CourseCard } from '@/components/public/CourseCard';
import { QuickEnquiryForm } from '@/components/public/QuickEnquiryForm';
import { apiRequest, resolveMediaUrl } from '@/services/api';
import { Banner, Course, CourseCategory, HomepageSection, PageContent, Trainer, WebsiteSettings } from '@/types';

const HERO_CONFIG = {
  badgeText: 'Build Your Future with',
  headingLine1: 'Industry-Ready',
  headingLine2: 'AI & Tech Skills',
  description:
    'Get expert-led training, hands-on projects, and placement support to kickstart your career.',
  backgroundImage: '/banners/hero-ai-bg.png',
  primaryCtaText: 'Explore Courses',
  primaryCtaUrl: '/courses',
  secondaryCtaText: 'Book Free Demo',
  secondaryCtaUrl: '/admission',
  features: [
    { icon: MonitorPlay, label: 'Live\nClasses' },
    { icon: Calendar, label: 'Hands-on\nProjects' },
    { icon: Award, label: 'Get Certified' },
    { icon: Briefcase, label: '100% Placement\nAssistance' },
  ],
};
interface BootstrapData {
  settings: WebsiteSettings;
  banners: Banner[];
  featuredCourses: Course[];
  categories: CourseCategory[];
  trainers: Trainer[];
  testimonials: any[];
  events: any[];
  blogs: any[];
  gallery: any[];
  placements: any[];
  projectsPage: PageContent | null;
  faqsPage: PageContent | null;
  infrastructurePage: PageContent | null;
  liveCounts: { totalStudents: number; totalCourses: number; totalTrainers: number };
}

export default function HomePage() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    apiRequest<BootstrapData>('/settings/bootstrap', { skipAuth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterMsg('');
    try {
      await apiRequest('/newsletter', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ email: newsletterEmail }),
      });
      setNewsletterMsg('Subscribed successfully! Watch your inbox for batch updates.');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg((err as Error).message);
    }
  };

  if (loading) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-7xl animate-pulse space-y-8 px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-80 rounded-2xl bg-[#eef4ff]" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-slate-100" />
            ))}
          </div>
        </div>
      </PublicShell>
    );
  }

  const sections = (data?.settings?.homepageSections || [])
    .filter((s) => s.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const banners = data?.banners || [];
  const activeBanner = banners[activeBannerIdx] || banners[0];

  const renderHeroSection = (key: string) => {
    const rawBg = activeBanner?.desktopImage;
    const heroBgImage =
      rawBg && !rawBg.includes('images.unsplash.com')
        ? rawBg.startsWith('/banners/')
          ? rawBg
          : resolveMediaUrl(rawBg)
        : HERO_CONFIG.backgroundImage;

    const badgeText =
      activeBanner?.badgeText &&
      activeBanner.badgeText !== 'Admissions Open • New Batches Starting Every Monday'
        ? activeBanner.badgeText
        : HERO_CONFIG.badgeText;

    const customHeading =
      activeBanner?.heading &&
      activeBanner.heading !== 'Master Practical Tech Skills & Launch Your IT Career' &&
      activeBanner.heading !== `${HERO_CONFIG.headingLine1} ${HERO_CONFIG.headingLine2}`
        ? activeBanner.heading
        : null;

    const description =
      activeBanner?.description &&
      !activeBanner.description.startsWith('Learn Full Stack Development, Data Analytics, Python, Tally Prime')
        ? activeBanner.description
        : HERO_CONFIG.description;

    const primaryCtaText = activeBanner?.ctaText || HERO_CONFIG.primaryCtaText;
    const primaryCtaUrl = activeBanner?.ctaUrl || HERO_CONFIG.primaryCtaUrl;
    const secondaryCtaText =
      activeBanner?.secondaryCtaText && activeBanner.secondaryCtaText !== 'Apply Online'
        ? activeBanner.secondaryCtaText
        : HERO_CONFIG.secondaryCtaText;
    const secondaryCtaUrl = activeBanner?.secondaryCtaUrl || HERO_CONFIG.secondaryCtaUrl;

    return (
      <section
        key={key}
        className="relative overflow-hidden border-b border-[#e2ebff] bg-[#f6f9ff]"
      >
        {/* Seamless deep-blue backdrop for ultra-wide screens */}
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[35%] bg-gradient-to-b from-[#013996] via-[#0142a4] to-[#002870] lg:block" />

        <div className="relative mx-auto max-w-[1440px]">
          {/* Desktop Background Image (Right Side) */}
          <img
            src={heroBgImage}
            alt={customHeading || `${HERO_CONFIG.headingLine1} ${HERO_CONFIG.headingLine2}`}
            onError={(e) => {
              if (!e.currentTarget.src.endsWith(HERO_CONFIG.backgroundImage)) {
                e.currentTarget.src = HERO_CONFIG.backgroundImage;
              }
            }}
            className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-auto max-w-none select-none object-cover object-right lg:block"
            style={{
              WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
              maskImage: 'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
            }}
          />

          {/* Soft left fade so text always stays crisp */}
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[56%] bg-gradient-to-r from-[#f6f9ff] via-[#f6f9ff]/95 via-75% to-transparent lg:block" />

          {/* Subtle dot pattern in bottom-left */}
          <div
            className="pointer-events-none absolute bottom-4 left-4 h-20 w-24 opacity-45"
            style={{
              backgroundImage: 'radial-gradient(#93b6ff 2px, transparent 2px)',
              backgroundSize: '12px 12px',
            }}
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:flex lg:min-h-[540px] lg:items-center lg:px-8 lg:py-14">
            <div className="max-w-[620px]">
              <span className="inline-flex items-center rounded-full bg-[#cfe2ff] px-5 py-1.5 text-[14px] font-semibold text-[#0b57d0] sm:text-[16px]">
                {badgeText}
              </span>

              <h1 className="mt-4 text-[36px] font-extrabold leading-[1.12] tracking-tight text-[#081b4b] sm:text-[46px] lg:text-[52px]">
                {customHeading ? (
                  customHeading
                ) : (
                  <>
                    <span className="block">{HERO_CONFIG.headingLine1}</span>
                    <span className="block text-[#0057ff]">{HERO_CONFIG.headingLine2}</span>
                  </>
                )}
              </h1>

              <p className="mt-4 max-w-[540px] text-[15px] leading-relaxed text-[#334155] sm:text-[17px]">
                {description}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:items-center sm:gap-0">
                {HERO_CONFIG.features.map((feat, idx) => {
                  const Icon = feat.icon;
                  return (
                    <React.Fragment key={feat.label}>
                      {idx > 0 && (
                        <div className="hidden h-8 w-px bg-[#cbd5e1] sm:mx-4 sm:block" />
                      )}
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e3edff] text-[#0057ff]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="whitespace-pre-line text-[12.5px] font-semibold leading-tight text-[#0f172a]">
                          {feat.label}
                        </span>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={primaryCtaUrl}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0057ff] px-7 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-[#0057ff]/25 transition hover:bg-[#0046d5]"
                >
                  <span>{primaryCtaText}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={secondaryCtaUrl}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#0057ff] bg-white px-6 py-3 text-[15px] font-semibold text-[#0057ff] shadow-sm transition hover:bg-[#eef4ff]"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0057ff] text-white">
                    <Play className="ml-0.5 h-2.5 w-2.5 fill-white" />
                  </span>
                  <span>{secondaryCtaText}</span>
                </Link>
              </div>

              {banners.length > 1 && (
                <div className="mt-6 flex gap-2">
                  {banners.map((b, idx) => (
                    <button
                      key={b._id}
                      type="button"
                      onClick={() => setActiveBannerIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeBannerIdx ? 'w-8 bg-[#0057ff]' : 'w-2 bg-[#93b6ff]'
                      }`}
                      aria-label={`Banner ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Mobile visual preview */}
            <div className="mt-8 lg:hidden">
              <img
                src={heroBgImage}
                alt={customHeading || `${HERO_CONFIG.headingLine1} ${HERO_CONFIG.headingLine2}`}
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith(HERO_CONFIG.backgroundImage)) {
                    e.currentTarget.src = HERO_CONFIG.backgroundImage;
                  }
                }}
                className="mx-auto w-full max-w-md rounded-2xl shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderSection = (section: HomepageSection) => {
    switch (section.type) {
      case 'hero':
        return renderHeroSection(section.key);

      case 'intro':
        return (
          <section key={section.key} className="border-b border-slate-100 bg-[#f5f8ff] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className="inline-block rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef]">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2.5 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-slate-600">{section.description}</p>
                  {section.ctaText && (
                    <Link href={section.ctaUrl || '/about'} className="btn-navy mt-5">
                      {section.ctaText} <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
                  {(section.items || []).map((item, idx) => (
                    <div key={idx} className="card p-5 hover:border-[#155eef]/40 hover:shadow-md">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef4ff] text-[#155eef]">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <h3 className="mt-3 text-[16px] font-bold text-[#102f68]">{item.title}</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'popular_courses':
        return (
          <section key={section.key} className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef]">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href={section.ctaUrl || '/courses'} className="btn-outline">
                  {section.ctaText || 'View All Courses'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(data?.featuredCourses || []).slice(0, 8).map((course) => (
                  <CourseCard key={course._id} course={course} />
                ))}
              </div>
            </div>
          </section>
        );

      case 'categories':
        return (
          <section key={section.key} className="bg-[#f5f8ff] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef] shadow-sm">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href={section.ctaUrl || '/categories'} className="btn-outline">
                  {section.ctaText || 'All Categories'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {(data?.categories || []).slice(0, 12).map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/courses?category=${cat.slug}`}
                    className="card group flex flex-col items-start p-4 hover:border-[#155eef] hover:shadow-md"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eef4ff] text-[#155eef] transition-colors group-hover:bg-[#155eef] group-hover:text-white">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-[16px] font-semibold text-[#102f68] group-hover:text-[#155eef]">{cat.name}</h3>
                    <p className="mt-1 line-clamp-2 text-[12px] text-slate-500">{cat.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'why_choose':
        return (
          <section key={section.key} className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <span className="inline-block rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef]">
                  {section.subtitle}
                </span>
                <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(section.items || []).map((item, idx) => (
                  <div key={idx} className="card p-6 hover:border-[#155eef]/40 hover:shadow-md">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef4ff] text-[#155eef]">
                      <Award className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-[16px] font-bold text-[#102f68]">{item.title}</h3>
                    <p className="mt-2 text-[14px] text-slate-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'methodology':
        return (
          <section
            key={section.key}
            className="py-14 text-white"
            style={{ background: 'linear-gradient(125deg, var(--color-primary, #102f68) 0%, #1344a6 60%, var(--color-accent, #155eef) 100%)' }}
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-blue-100">
                  {section.subtitle}
                </span>
                <h2 className="mt-2 text-[22px] font-bold text-white sm:text-[24px]">{section.title}</h2>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(section.items || []).map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
                    <span className="text-[22px] font-extrabold text-[#93b6ff]">{step.value || `0${idx + 1}`}</span>
                    <h3 className="mt-3 text-[16px] font-bold text-white">{step.title}</h3>
                    <p className="mt-2 text-[14px] text-blue-100">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'practical_training':
        return (
          <section key={section.key} className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="card grid grid-cols-1 overflow-hidden border-[#dce8ff] lg:grid-cols-2">
                <div className="flex flex-col justify-center p-8 lg:p-10">
                  <span className="inline-block w-fit rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef]">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2.5 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-slate-600">{section.description}</p>
                  <div className="mt-6">
                    <Link href={section.ctaUrl || '/contact'} className="btn-primary">
                      {section.ctaText || 'Book a Free Lab Demo'} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
                <div className="h-64 bg-[#eef4ff] lg:h-auto">
                  {section.image && (
                    <img src={resolveMediaUrl(section.image)} alt={section.title} className="h-full w-full object-cover" />
                  )}
                </div>
              </div>
            </div>
          </section>
        );

      case 'trainers':
        return (
          <section key={section.key} className="bg-[#f5f8ff] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef] shadow-sm">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href="/faculty" className="btn-outline">
                  {section.ctaText || 'View All Faculty'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(data?.trainers || []).slice(0, 4).map((t) => (
                  <div key={t._id} className="card overflow-hidden p-5 text-center hover:border-[#155eef]/40 hover:shadow-md">
                    <img
                      src={resolveMediaUrl(t.photo) || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&q=80'}
                      alt={t.name}
                      className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-[#eef4ff]"
                    />
                    <h3 className="mt-4 text-[16px] font-bold text-[#102f68]">{t.name}</h3>
                    <p className="text-[12px] font-semibold text-[#155eef]">{t.designation}</p>
                    <p className="mt-1 text-[12px] text-slate-500">{t.qualification} • {t.experience}</p>
                    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                      {(t.skills || []).slice(0, 3).map((sk) => (
                        <span key={sk} className="rounded bg-[#eef4ff] px-2 py-0.5 text-[12px] font-medium text-[#102f68]">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'stats':
        return (
          <section key={section.key} className="border-y border-[#dce8ff] bg-white py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {(section.items || []).map((st, idx) => (
                  <div key={idx} className="rounded-xl border border-[#eef4ff] bg-[#f5f8ff] p-5 text-center">
                    <div className="text-[28px] font-extrabold text-[#155eef] sm:text-[32px]">{st.value}</div>
                    <div className="mt-1 text-[14px] font-semibold text-[#102f68]">{st.title}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'placements':
        return (
          <section key={section.key} className="bg-[#f5f8ff] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef] shadow-sm">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href="/placements" className="btn-outline">
                  {section.ctaText || 'Explore Placements'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                {(data?.placements || []).slice(0, 4).map((p) => (
                  <div key={p._id} className="card flex flex-col justify-between p-6 hover:border-[#155eef]/40 hover:shadow-md">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase text-[#155eef]">
                          <Briefcase className="h-3.5 w-3.5" /> {p.companyName}
                        </span>
                        <span className="rounded-full bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-semibold text-[#102f68]">
                          {p.salaryDetails}
                        </span>
                      </div>
                      <h3 className="mt-2 text-[16px] font-bold text-[#102f68]">{p.jobTitle}</h3>
                      <p className="mt-1.5 line-clamp-2 text-[14px] text-slate-600">{p.jobDescription}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[12px] text-slate-500">
                      <span>{p.location}</span>
                      <Link href="/placements" className="text-[14px] font-semibold text-[#155eef] hover:underline">
                        View Opportunity →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'infrastructure':
        return (
          <section key={section.key} className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef]">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href="/infrastructure" className="btn-outline">
                  {section.ctaText || 'Tour Campus'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {(data?.gallery || []).slice(0, 4).map((g) => (
                  <div key={g._id} className="card overflow-hidden hover:border-[#155eef]/40 hover:shadow-md">
                    <img src={resolveMediaUrl(g.url)} alt={g.title} className="h-44 w-full object-cover" />
                    <div className="p-4">
                      <span className="text-[12px] font-semibold uppercase text-[#155eef]">{g.album}</span>
                      <h3 className="mt-1 text-[16px] font-bold text-[#102f68]">{g.title}</h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'projects':
        return (
          <section key={section.key} className="bg-[#f5f8ff] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef] shadow-sm">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href="/projects" className="btn-outline">
                  {section.ctaText || 'View All Projects'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {(data?.projectsPage?.sections?.[0]?.items || []).slice(0, 4).map((proj, idx) => (
                  <div key={idx} className="card p-5 hover:border-[#155eef]/40 hover:shadow-md">
                    <span className="inline-flex items-center gap-1 rounded bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-semibold text-[#102f68]">
                      <Code2 className="h-3.5 w-3.5 text-[#155eef]" /> {proj.tag || 'Capstone'}
                    </span>
                    <h3 className="mt-3 text-[16px] font-bold text-[#102f68]">{proj.title}</h3>
                    <p className="mt-1.5 text-[14px] text-slate-600">{proj.description}</p>
                    {proj.meta && <p className="mt-3 text-[12px] font-semibold text-[#155eef]">{proj.meta}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'success_stories':
      case 'testimonials':
        if (section.type === 'success_stories') return null;
        return (
          <section key={section.key} className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef]">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href="/testimonials" className="btn-outline">
                  {section.ctaText || 'All Testimonials'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {(data?.testimonials || []).slice(0, 3).map((t) => (
                  <div key={t._id} className="card flex flex-col justify-between p-6 hover:border-[#155eef]/40 hover:shadow-md">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-0.5 text-[#155eef]">
                          {Array.from({ length: t.rating || 5 }).map((_, idx) => (
                            <Star key={idx} className="h-4 w-4 fill-current" />
                          ))}
                        </div>
                        <Quote className="h-5 w-5 text-[#bfd4ff]" />
                      </div>
                      <p className="mt-4 text-[14px] leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
                    </div>
                    <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                      <img
                        src={resolveMediaUrl(t.studentPhoto) || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80'}
                        alt={t.studentName}
                        className="h-10 w-10 rounded-full object-cover ring-2 ring-[#eef4ff]"
                      />
                      <div>
                        <div className="text-[16px] font-bold text-[#102f68]">{t.studentName}</div>
                        <div className="text-[12px] text-slate-500">
                          {t.designation}{t.company ? ` @ ${t.company}` : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'events':
        return (
          <section key={section.key} className="bg-[#f5f8ff] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef] shadow-sm">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href="/events" className="btn-outline">
                  {section.ctaText || 'All Events'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                {(data?.events || []).slice(0, 2).map((ev) => (
                  <div key={ev._id} className="card flex flex-col overflow-hidden sm:flex-row hover:border-[#155eef]/40 hover:shadow-md">
                    {ev.image && (
                      <img src={resolveMediaUrl(ev.image)} alt={ev.title} className="h-44 w-full object-cover sm:h-auto sm:w-48" />
                    )}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <span className="rounded bg-[#eef4ff] px-2.5 py-0.5 text-[12px] font-bold text-[#155eef]">
                          {ev.category}
                        </span>
                        <h3 className="mt-2 text-[16px] font-bold text-[#102f68]">{ev.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-[14px] text-slate-600">{ev.description}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#155eef]" />
                          {new Date(ev.eventDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#102f68]" /> {ev.venue}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'blogs':
        return (
          <section key={section.key} className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-[#eef4ff] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef]">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
                </div>
                <Link href="/blog" className="btn-outline">
                  {section.ctaText || 'Read Blog'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {(data?.blogs || []).slice(0, 3).map((b) => (
                  <div key={b._id} className="card overflow-hidden hover:border-[#155eef]/40 hover:shadow-md">
                    {b.featuredImage && (
                      <img src={resolveMediaUrl(b.featuredImage)} alt={b.title} className="h-44 w-full object-cover" />
                    )}
                    <div className="p-5">
                      <span className="text-[12px] font-bold uppercase text-[#155eef]">{b.category}</span>
                      <h3 className="mt-1.5 line-clamp-2 text-[16px] font-bold text-[#102f68]">
                        <Link href={`/blog/${b.slug}`} className="hover:text-[#155eef]">{b.title}</Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[14px] text-slate-600">{b.excerpt}</p>
                      <Link href={`/blog/${b.slug}`} className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-[#155eef] hover:underline">
                        Read Article <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'faqs': {
        const faqItems = data?.faqsPage?.sections?.[0]?.items || [];
        return (
          <section key={section.key} className="bg-[#f5f8ff] py-14">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <span className="inline-block rounded-full bg-white px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#155eef] shadow-sm">
                  {section.subtitle}
                </span>
                <h2 className="mt-2 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
              </div>
              <div className="mt-8 space-y-3">
                {faqItems.slice(0, 5).map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="card overflow-hidden hover:border-[#155eef]/40">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between p-5 text-left text-[14px]"
                      >
                        <span className="text-[16px] font-bold text-[#102f68]">{item.title}</span>
                        <ChevronDown className={`h-4 w-4 text-[#155eef] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && <div className="border-t border-slate-100 px-5 py-4 text-[14px] text-slate-600">{item.description}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }

      case 'enquiry_cta':
        return (
          <section key={section.key} className="bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div
                className="grid grid-cols-1 gap-8 rounded-2xl p-8 text-white shadow-xl lg:grid-cols-12 lg:p-10"
                style={{ background: 'linear-gradient(125deg, var(--color-primary, #102f68) 0%, #1344a6 55%, var(--color-accent, #155eef) 100%)' }}
              >
                <div className="flex flex-col justify-center lg:col-span-5">
                  <span className="inline-block w-fit rounded-full bg-white/10 px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-blue-100">
                    {section.subtitle}
                  </span>
                  <h2 className="mt-2.5 text-[22px] font-bold text-white sm:text-[24px]">{section.title}</h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-blue-100">
                    Speak directly with our senior career counselors to choose the right course, batch schedule, and scholarship options.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/admission"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-[14px] font-bold text-[#102f68] shadow-sm transition hover:bg-[#eef4ff] hover:text-[#155eef]"
                    >
                      Apply for Admission <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/verify-certificate"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-white/20"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#93b6ff]" /> Verify Certificate
                    </Link>
                  </div>
                </div>
                <div className="rounded-xl bg-white p-6 text-slate-900 shadow-lg lg:col-span-7">
                  <h3 className="mb-4 text-[18px] font-bold text-[#102f68]">Quick Course Enquiry</h3>
                  <QuickEnquiryForm courses={data?.featuredCourses || []} source="Homepage Enquiry CTA" />
                </div>
              </div>
            </div>
          </section>
        );

      case 'newsletter':
        return (
          <section key={section.key} className="border-t border-[#dce8ff] bg-[#f5f8ff] py-10">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row lg:px-8">
              <div>
                <h3 className="text-[18px] font-bold text-[#102f68] sm:text-[20px]">{section.title}</h3>
                <p className="text-[14px] text-slate-600">{section.subtitle || 'Get upcoming batch dates, free workshops, and placement updates.'}</p>
              </div>
              <form onSubmit={handleNewsletter} className="flex w-full max-w-md gap-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  className="input-field"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit" className="btn-primary shrink-0">
                  <Send className="h-4 w-4" /> Subscribe
                </button>
              </form>
            </div>
            {newsletterMsg && (
              <p className="mx-auto mt-3 max-w-7xl px-4 text-right text-[12px] font-medium text-emerald-700 sm:px-6 lg:px-8">
                {newsletterMsg}
              </p>
            )}
          </section>
        );

      default:
        return (
          <section key={section.key} className="py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#155eef]">{section.subtitle}</span>
              <h2 className="mt-1 text-[22px] font-bold text-[#102f68] sm:text-[24px]">{section.title}</h2>
              {section.description && <p className="mt-3 text-[14px] text-slate-600">{section.description}</p>}
            </div>
          </section>
        );
    }
  };

  return (
    <PublicShell>
      {sections.length > 0 ? (
        sections.map((section) => renderSection(section))
      ) : (
        <>
          {renderHeroSection('hero-fallback')}
          <div className="mx-auto max-w-3xl px-4 py-14 text-center">
            <Users className="mx-auto h-10 w-10 text-[#155eef]" />
            <h2 className="mt-3 text-[22px] font-bold text-[#102f68] sm:text-[24px]">
              Welcome to {data?.settings?.siteName || 'ApexTech'}
            </h2>
            <p className="mt-2 text-[14px] text-slate-600">
              Configure homepage sections from the Admin Panel or ensure the backend API is running.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/courses" className="btn-primary">Browse Courses</Link>
              <Link href="/admin/login" className="btn-navy">Admin Login</Link>
            </div>
          </div>
        </>
      )}
    </PublicShell>
  );
}
