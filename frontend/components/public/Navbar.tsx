'use client';

import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { resolveMediaUrl } from '@/services/api';
import { Mail, Menu, Phone, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import styles from './Navbar.module.css';

export function Navbar() {
  const { settings } = useSettings();
  const { user } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const logoUrl = settings.logo ? resolveMediaUrl(settings.logo).replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?=\/)/i, 'https://konnect.teknikoai.com') : null;
  const home = pathname === '/';

  const navItems = (settings.headerConfig?.navItems || [])
    .filter((i) => i.isVisible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <header className={`${styles.header} sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur`}>
      {settings.headerConfig?.showTopBar !== false && (
        <div
          className="text-[12px] text-blue-100"
          style={{ backgroundColor: 'var(--color-primary, #102f68)' }}
        >
          <div className={`${styles.topRow} mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8`}>
            <div className="flex flex-wrap items-center gap-5">
              {settings.phone && (
                <a href={`tel:${settings.phone}`} className="flex items-center gap-1.5 text-[12px] font-medium transition hover:text-white">
                  <Phone className="h-3.5 w-3.5 text-[#93b6ff]" />
                  <span>{settings.phone}</span>
                </a>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 text-[12px] font-medium transition hover:text-white">
                  <Mail className="h-3.5 w-3.5 text-[#93b6ff]" />
                  <span>{settings.email}</span>
                </a>
              )}
            </div>
            {/* <div className="flex items-center gap-4 text-[12px] font-medium">
              <Link href="/verify-certificate" className="flex items-center gap-1 transition hover:text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#93b6ff]" />
                <span>Verify Certificate</span>
              </Link>
              <span className="text-white/25">|</span>
              <Link href="/student/login" className="transition hover:text-white">
                Student Portal
              </Link>
              <span className="text-white/25">|</span>
              <Link href="/admin/login" className="transition hover:text-white">
                Admin
              </Link>
            </div> */}
          </div>
        </div>
      )}

      <div className={`${styles.mainRow} mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8`}>
        <Link href="/" className={`${styles.brand} flex items-center gap-2.5`}>
          <img
            src={logoUrl && failedLogo !== logoUrl ? logoUrl : '/brand/teknikoai-logo.png'}
            onError={() => { if (logoUrl && failedLogo !== logoUrl) setFailedLogo(logoUrl); }}
            alt=""
            className={styles.logo}
          />
          <span className="block text-[20px] font-bold tracking-tight text-[#102f68]">
            {settings.siteName || 'TeknikoAI'}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className={`${styles.desktopNav} hidden items-center lg:flex`}>
          {navItems.map((item) => {
            const active = pathname === item.url || (item.url !== '/' && pathname.startsWith(item.url + '/'));
            return (
              <Link
                key={item.url + item.label}
                href={item.url}
                aria-current={active ? 'page' : undefined}
                className={`${styles.navLink} ${home ? '' : 'rounded-md px-2.5 py-1.5 text-[14px] font-medium transition-colors'} ${home ? '' : (
                  active
                    ? 'bg-[#eef4ff] font-semibold text-[#155eef]'
                    : 'text-slate-700 hover:bg-[#eef4ff]/60 hover:text-[#155eef]')
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={`${styles.desktopCta} hidden items-center gap-2.5 lg:flex`}>
          {/* {user ? (
            <Link
              href={user.role === 'Student' ? '/student/dashboard' : '/admin/dashboard'}
              className="btn-outline"
            >
              <UserCircle className="h-4 w-4 text-[#155eef]" />
              <span>Dashboard</span>
            </Link>
          ) : (
            ""
          )} */}
          <Link href={settings.headerConfig?.ctaUrl || '/admission'} className={`${styles.cta} ${home ? "" : "btn-primary"}`}>
            {settings.headerConfig?.ctaText || 'Apply Online'}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className={`${styles.toggle} rounded-lg border border-slate-200 p-2 text-[#102f68] hover:bg-[#eef4ff] lg:hidden`}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div id="public-mobile-menu" className={`${styles.mobilePanel} border-t border-slate-200 bg-white px-4 py-4 lg:hidden`}>
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const active = pathname === item.url || (item.url !== '/' && pathname.startsWith(item.url + '/'));
              return (
                <Link
                  key={item.url + item.label}
                  href={item.url}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-[14px] font-medium ${
                    active ? 'bg-[#eef4ff] font-semibold text-[#155eef]' : 'text-slate-700 hover:bg-[#eef4ff]/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              <Link
                href={user ? (user.role === 'Student' ? '/student/dashboard' : '/admin/dashboard') : '/student/login'}
                onClick={() => setMobileOpen(false)}
                className="btn-outline w-full"
              >
                {user ? 'Open Dashboard' : 'Student Portal Login'}
              </Link>
              <Link
                href={settings.headerConfig?.ctaUrl || '/admission'}
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                {settings.headerConfig?.ctaText || 'Apply Online'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
