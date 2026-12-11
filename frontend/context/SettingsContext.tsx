'use client';

import { apiRequest } from '@/services/api';
import { WebsiteSettings } from '@/types';
import { usePathname } from 'next/navigation';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const DEFAULT_SETTINGS: WebsiteSettings = {
  siteName: 'TeknikoAI',
  tagline: 'AI Training, Development & Placement Center in Noida, India',
  logo: '',
  favicon: '',
  email: 'admissions@apextech.edu',
  phone: '+91 98765 43210',
  whatsapp: '+91 98765 43210',
  address: '3rd Floor, Tech Park Plaza, MG Road, Bengaluru',
  mapUrl: '',
  openingHours: 'Mon - Sat: 8:00 AM - 8:00 PM',
  socialLinks: {},
  themeColors: {
    primary: '#102f68',
    secondary: '#155eef',
    accent: '#155eef',
    accentHover: '#114ec9',
  },
  headerConfig: {
    showTopBar: true,
    ctaText: 'Apply Online',
    ctaUrl: '/admission',
    navItems: [
      { label: 'Home', url: '/', order: 1, isVisible: true },
      { label: 'Courses', url: '/courses', order: 2, isVisible: true },
      { label: 'Categories', url: '/categories', order: 3, isVisible: true },
      { label: 'Faculty', url: '/faculty', order: 4, isVisible: true },
      { label: 'Placements', url: '/placements', order: 5, isVisible: true },
      { label: 'About', url: '/about', order: 6, isVisible: true },
      { label: 'Blog', url: '/blog', order: 7, isVisible: true },
      { label: 'Contact', url: '/contact', order: 8, isVisible: true },
    ],
  },
  footerConfig: {
    description: 'Empowering learners with practical IT training and career placement support.',
    quickLinks: [],
    courseLinks: [],
    copyrightText: '© 2026 ApexTech Computer Institute. All rights reserved.',
  },
  homepageSections: [],
  seoDefaults: {
    title: 'ApexTech Computer Institute',
    description: 'Career-focused computer training institute.',
    keywords: 'computer training, IT courses',
    ogImage: '',
  },
};

interface SettingsContextValue {
  settings: WebsiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
});

function applyThemeVars(colors?: WebsiteSettings['themeColors']) {
  if (typeof document === 'undefined' || !colors) return;
  const root = document.documentElement;
  const primary = !colors.primary || colors.primary.toLowerCase() === '#0f2547' ? '#102f68' : colors.primary;
  const secondary = !colors.secondary || colors.secondary.toLowerCase() === '#1e3a6d' ? '#155eef' : colors.secondary;
  const accent = !colors.accent || colors.accent.toLowerCase() === '#f97316' ? '#155eef' : colors.accent;
  const accentHover = !colors.accentHover || colors.accentHover.toLowerCase() === '#ea580c' ? '#114ec9' : colors.accentHover;

  root.style.setProperty('--color-primary', primary);
  root.style.setProperty('--color-secondary', secondary);
  root.style.setProperty('--color-accent', accent);
  root.style.setProperty('--color-accent-hover', accentHover);
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiRequest<WebsiteSettings>('/settings', { skipAuth: true });
      if (res.data) {
        const normalizedSiteName =
          !res.data.siteName || res.data.siteName.trim() === 'TeknikoAI'
            ? 'TeknikoAI'
            : res.data.siteName.trim();
        const normalizedTagline = res.data.tagline?.trim() || '';
        const normalizedSettings = {
          ...res.data,
          siteName: normalizedSiteName,
          tagline: normalizedTagline,
        };
        setSettings(normalizedSettings);
        applyThemeVars(normalizedSettings.themeColors);
      }
    } catch {
      // keep fallback defaults if backend offline during initial render
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    // CMS pages own their title via Next metadata and the CMS renderer.
    if (document.querySelector('[data-cms-page]')) return;
    const title = [settings.siteName, settings.tagline].filter(Boolean).join(' – ');
    document.title = title || 'TeknikoAI';
  }, [pathname, settings.siteName, settings.tagline]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
