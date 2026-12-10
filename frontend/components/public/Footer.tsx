'use client';

import { useSettings } from '@/context/SettingsContext';
import { resolveMediaUrl } from '@/services/api';
import { Clock, Facebook, GraduationCap, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  const { settings } = useSettings();
  const quickLinks = (settings.footerConfig?.quickLinks || []).filter((l) => l.isVisible !== false);
  const courseLinks = (settings.footerConfig?.courseLinks || []).filter((l) => l.isVisible !== false);

  return (
    <footer
      className="text-blue-100"
      style={{ backgroundColor: 'var(--color-primary, #102f68)' }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              {settings.logo ? (
                <img src={resolveMediaUrl(settings.logo)} alt={settings.siteName} className="h-9 w-auto rounded bg-white p-1" />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#155eef]">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
              )}
              <span className="text-[18px] font-bold text-white">{settings.siteName}</span>
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-blue-100/85">
              {settings.footerConfig?.description}
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {settings.socialLinks?.facebook && (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 p-2 transition hover:bg-[#155eef]">
                  <Facebook className="h-4 w-4 text-white" />
                </a>
              )}
              {settings.socialLinks?.instagram && (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 p-2 transition hover:bg-[#155eef]">
                  <Instagram className="h-4 w-4 text-white" />
                </a>
              )}
              {settings.socialLinks?.linkedin && (
                <a href={settings.socialLinks.linkedin} target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 p-2 transition hover:bg-[#155eef]">
                  <Linkedin className="h-4 w-4 text-white" />
                </a>
              )}
              {settings.socialLinks?.youtube && (
                <a href={settings.socialLinks.youtube} target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 p-2 transition hover:bg-[#155eef]">
                  <Youtube className="h-4 w-4 text-white" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-[16px] font-semibold uppercase tracking-wider text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {quickLinks.length > 0 ? (
                quickLinks.map((link) => (
                  <li key={link.url + link.label}>
                    <Link href={link.url} className="transition hover:text-[#93b6ff]">
                      {link.label}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li><Link href="/about" className="transition hover:text-[#93b6ff]">About Institute</Link></li>
                  <li><Link href="/courses" className="transition hover:text-[#93b6ff]">All Courses</Link></li>
                  <li><Link href="/faculty" className="transition hover:text-[#93b6ff]">Expert Faculty</Link></li>
                  <li><Link href="/placements" className="transition hover:text-[#93b6ff]">Placement Cell</Link></li>
                  <li><Link href="/verify-certificate" className="transition hover:text-[#93b6ff]">Verify Certificate</Link></li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-[16px] font-semibold uppercase tracking-wider text-white">Popular Courses</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {courseLinks.length > 0 ? (
                courseLinks.map((link) => (
                  <li key={link.url + link.label}>
                    <Link href={link.url} className="transition hover:text-[#93b6ff]">
                      {link.label}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li><Link href="/courses" className="transition hover:text-[#93b6ff]">Full Stack Web Development</Link></li>
                  <li><Link href="/courses" className="transition hover:text-[#93b6ff]">Data Analytics & Python</Link></li>
                  <li><Link href="/courses" className="transition hover:text-[#93b6ff]">Tally Prime with GST</Link></li>
                  <li><Link href="/courses" className="transition hover:text-[#93b6ff]">UI/UX Design</Link></li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-[16px] font-semibold uppercase tracking-wider text-white">Contact Campus</h3>
            <ul className="mt-4 space-y-3 text-[14px]">
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#93b6ff]" />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#93b6ff]" />
                  <a href={`tel:${settings.phone}`} className="hover:text-white">{settings.phone}</a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#93b6ff]" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a>
                </li>
              )}
              {settings.openingHours && (
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#93b6ff]" />
                  <span>{settings.openingHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-[12px] text-blue-200/80 sm:flex-row">
          <p>{settings.footerConfig?.copyrightText || `© ${new Date().getFullYear()} ${settings.siteName}. All rights reserved.`}</p>
          <div className="flex gap-5">
            <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="hover:text-white">Terms & Conditions</Link>
            {/* <Link href="/gallery" className="hover:text-white">Gallery</Link> */}
          </div>
        </div>
      </div>
    </footer>
  );
}
