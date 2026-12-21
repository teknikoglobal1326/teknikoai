'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  CheckSquare,
  CreditCard,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Newspaper,
  PhoneCall,
  Search,
  Settings,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';

const ADMIN_LINKS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Chatbot Management', href: '/admin/dashboard/chatbot', icon: MessageSquareQuote },
  { label: 'Website Management', href: '/admin/dashboard/website', icon: Globe },
  { label: 'Homepage Management', href: '/admin/dashboard/homepage', icon: LayoutTemplate },
  { label: 'Course Management', href: '/admin/dashboard/courses', icon: BookOpen },
  { label: 'Category Management', href: '/admin/dashboard/categories', icon: FolderKanban },
  { label: 'Student Management', href: '/admin/dashboard/students', icon: GraduationCap },
  { label: 'Admission Management', href: '/admin/dashboard/admissions', icon: UserPlus },
  { label: 'Enquiry Management', href: '/admin/dashboard/enquiries', icon: PhoneCall },
  { label: 'Batch Management', href: '/admin/dashboard/batches', icon: Calendar },
  { label: 'Trainer Management', href: '/admin/dashboard/trainers', icon: UserCheck },
  { label: 'Attendance Management', href: '/admin/dashboard/attendance', icon: CheckSquare },
  { label: 'Fee Management', href: '/admin/dashboard/fees', icon: CreditCard },
  { label: 'Certificate Management', href: '/admin/dashboard/certificates', icon: Award },
  { label: 'Placement Management', href: '/admin/dashboard/placements', icon: Briefcase },
  { label: 'Testimonials', href: '/admin/dashboard/testimonials', icon: MessageSquareQuote },
  { label: 'Gallery', href: '/admin/dashboard/gallery', icon: ImageIcon },
  { label: 'Blog Management', href: '/admin/dashboard/blogs', icon: FileText },
  { label: 'Events Management', href: '/admin/dashboard/events', icon: Calendar },
  { label: 'Contact Messages', href: '/admin/dashboard/messages', icon: Mail },
  { label: 'Newsletter', href: '/admin/dashboard/newsletter', icon: Newspaper },
  { label: 'User Management', href: '/admin/dashboard/users', icon: Users },
  { label: 'Reports', href: '/admin/dashboard/reports', icon: BarChart3 },
  { label: 'SEO Settings', href: '/admin/dashboard/seo', icon: Search },
  { label: 'General Settings', href: '/admin/dashboard/settings', icon: Settings },
  { label: 'Profile & Security', href: '/admin/dashboard/security', icon: Shield },
];

const PUBLIC_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || '/';

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const { settings } = useSettings();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user || user.role === 'Student') {
        router.replace('/admin/login');
      }
    }
  }, [user, loading, router]);

  if (loading || !user || user.role === 'Student') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f8ff]">
        <div className="text-[14px] font-medium text-[#102f68]">Verifying admin session...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f5f8ff]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col text-blue-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ backgroundColor: 'var(--color-primary, #102f68)' }}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#155eef] text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="truncate">
              <div className="truncate text-[16px] font-bold text-white">{settings.siteName}</div>
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#93b6ff]">
                Admin Panel
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-blue-200 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
          {ADMIN_LINKS.filter(item => item.href!=='/admin/dashboard/chatbot' || ['Super Admin','Admin','Manager'].includes(user.role)).map((item) => {
            const Icon = item.icon;
            const active = pathname?.replace(/^\/india(?=\/|$)/, '/admin') === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? 'bg-[#155eef] font-semibold text-white shadow-sm'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/15 p-3">
          <div className="mb-2 flex items-center justify-between px-2">
            <div className="truncate">
              <div className="truncate text-[14px] font-semibold text-white">{user.name}</div>
              <div className="text-[12px] text-[#93b6ff]">{user.role}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push('/admin/login');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-[14px] font-semibold text-white transition hover:bg-red-600"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#dce8ff] bg-white px-4 py-3.5 shadow-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#dce8ff] p-2 text-[#102f68] hover:bg-[#eef4ff] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-bold leading-tight text-[#102f68]">{title}</h1>
              {subtitle && <p className="text-[12px] text-slate-500">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {actions}
            <Link
              href={PUBLIC_SITE_URL}
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg border border-[#dce8ff] bg-[#f5f8ff] px-3.5 py-2 text-[14px] font-semibold text-[#102f68] transition hover:border-[#155eef] hover:text-[#155eef] sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" /> Live Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
