import mongoose, { Document, Schema } from 'mongoose';

export interface INavLink {
  label: string;
  url: string;
  order: number;
  isExternal?: boolean;
  isVisible?: boolean;
}

export interface IHomepageSection {
  key: string;
  type:
    | 'hero'
    | 'intro'
    | 'popular_courses'
    | 'categories'
    | 'why_choose'
    | 'methodology'
    | 'practical_training'
    | 'trainers'
    | 'success_stories'
    | 'placements'
    | 'infrastructure'
    | 'projects'
    | 'stats'
    | 'testimonials'
    | 'events'
    | 'blogs'
    | 'faqs'
    | 'enquiry_cta'
    | 'newsletter'
    | 'custom';
  title: string;
  subtitle: string;
  description?: string;
  image?: string;
  ctaText?: string;
  ctaUrl?: string;
  secondaryCtaText?: string;
  secondaryCtaUrl?: string;
  items?: {
    title: string;
    description?: string;
    icon?: string;
    value?: string;
    image?: string;
    link?: string;
    tag?: string;
  }[];
  enabled: boolean;
  order: number;
}

export interface IWebsiteSettings extends Document {
  siteName: string;
  tagline: string;
  logo: string;
  favicon: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  mapUrl: string;
  openingHours: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
    twitter?: string;
  };
  themeColors: {
    primary: string;
    secondary: string;
    accent: string;
    accentHover: string;
  };
  headerConfig: {
    showTopBar: boolean;
    ctaText: string;
    ctaUrl: string;
    navItems: INavLink[];
  };
  footerConfig: {
    description: string;
    quickLinks: INavLink[];
    courseLinks: INavLink[];
    copyrightText: string;
  };
  homepageSections: IHomepageSection[];
  seoDefaults: {
    title: string;
    description: string;
    keywords: string;
    ogImage: string;
  };
  smtpConfig?: {
    enabled: boolean;
    fromName: string;
    fromEmail: string;
  };
}

const navLinkSchema = new Schema<INavLink>(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
    order: { type: Number, default: 0 },
    isExternal: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  },
  { _id: false }
);

const homepageSectionSchema = new Schema<IHomepageSection>(
  {
    key: { type: String, required: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    ctaText: { type: String, default: '' },
    ctaUrl: { type: String, default: '' },
    secondaryCtaText: { type: String, default: '' },
    secondaryCtaUrl: { type: String, default: '' },
    items: [
      {
        title: { type: String },
        description: { type: String },
        icon: { type: String },
        value: { type: String },
        image: { type: String },
        link: { type: String },
        tag: { type: String },
      },
    ],
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const websiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    siteName: { type: String, default: 'TeknikoAI' },
    tagline: { type: String, default: 'AI Training, Development & Placement Center in Noida, India' },
    logo: { type: String, default: '' },
    favicon: { type: String, default: '' },
    email: { type: String, default: 'admissions@apextech.edu' },
    phone: { type: String, default: '+91 98765 43210' },
    whatsapp: { type: String, default: '+91 98765 43210' },
    address: { type: String, default: '3rd Floor, Tech Park Plaza, MG Road, Bengaluru 560001' },
    mapUrl: { type: String, default: 'https://maps.google.com/?q=MG+Road+Bengaluru' },
    openingHours: { type: String, default: 'Mon - Sat: 8:00 AM - 8:00 PM' },
    socialLinks: {
      facebook: { type: String, default: 'https://facebook.com' },
      instagram: { type: String, default: 'https://instagram.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
      youtube: { type: String, default: 'https://youtube.com' },
      twitter: { type: String, default: 'https://x.com' },
    },
    themeColors: {
      primary: { type: String, default: '#0f2547' },
      secondary: { type: String, default: '#1e3a6d' },
      accent: { type: String, default: '#f97316' },
      accentHover: { type: String, default: '#ea580c' },
    },
    headerConfig: {
      showTopBar: { type: Boolean, default: true },
      ctaText: { type: String, default: 'Apply Now' },
      ctaUrl: { type: String, default: '/admission' },
      navItems: [navLinkSchema],
    },
    footerConfig: {
      description: {
        type: String,
        default:
          'Empowering learners with practical computer skills, software engineering mastery, and dedicated career placement support since 2014.',
      },
      quickLinks: [navLinkSchema],
      courseLinks: [navLinkSchema],
      copyrightText: { type: String, default: '© 2026 ApexTech Computer Institute. All rights reserved.' },
    },
    homepageSections: [homepageSectionSchema],
    seoDefaults: {
      title: { type: String, default: 'ApexTech Computer Institute | Career-Focused IT Training' },
      description: {
        type: String,
        default:
          'Premier computer training institute offering Full Stack Web Development, Python, Data Analytics, Tally Prime, UI/UX Design, and Cyber Security courses with 100% practical labs.',
      },
      keywords: { type: String, default: 'computer training institute, coding bootcamp, IT courses, full stack, python, tally prime' },
      ogImage: { type: String, default: '' },
    },
    smtpConfig: {
      enabled: { type: Boolean, default: false },
      fromName: { type: String, default: 'ApexTech Computer Institute' },
      fromEmail: { type: String, default: 'noreply@apextech.edu' },
    },
  },
  { timestamps: true }
);

export const WebsiteSettings = mongoose.model<IWebsiteSettings>('WebsiteSettings', websiteSettingsSchema);
