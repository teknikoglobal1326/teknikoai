import type { VisualDesign } from './visualDesign';
export type RoleName =
  | 'Super Admin'
  | 'Admin'
  | 'Manager'
  | 'Admission Staff'
  | 'Trainer'
  | 'Student';

export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: RoleName;
  isActive?: boolean;
  permissions?: string[];
  lastLogin?: string;
}

export interface CourseCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image: string;
  order: number;
  isActive: boolean;
  courseCount?: number;
}

export interface Trainer {
  _id: string;
  name: string;
  photo: string;
  email: string;
  phone: string;
  qualification: string;
  experience: string;
  designation: string;
  skills: string[];
  assignedCourses?: Course[];
  bio: string;
  socialLinks?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    website?: string;
  };
  status: 'Active' | 'Inactive';
}

export interface Course {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  shortDescription: string;
  fullDescription: string;
  category: CourseCategory | string;
  duration: string;
  fees: number;
  discountedFees: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  mode: 'Online' | 'Offline' | 'Hybrid';
  syllabus: string[];
  modules: { title: string; duration?: string; topics: string[] }[];
  learningOutcomes: string[];
  eligibility: string;
  certificationInfo: string;
  trainer?: Trainer;
  demoVideo?: string;
  gallery?: string[];
  isFeatured: boolean;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface NavLinkItem {
  label: string;
  url: string;
  order: number;
  isExternal?: boolean;
  isVisible?: boolean;
}

export interface HomepageSection {
  _id?: string;
  key: string;
  type: string;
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

export interface WebsiteSettings {
  _id?: string;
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
    navItems: NavLinkItem[];
  };
  footerConfig: {
    description: string;
    quickLinks: NavLinkItem[];
    courseLinks: NavLinkItem[];
    copyrightText: string;
  };
  homepageSections: HomepageSection[];
  seoDefaults: {
    title: string;
    description: string;
    keywords: string;
    ogImage: string;
  };
}

export interface Banner {
  _id: string;
  title: string;
  heading: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  badgeText: string;
  order: number;
  isActive: boolean;
}

export interface PageContent {
  visualDesign?: VisualDesign | null;
  _id: string;
  title: string;
  slug: string;
  subtitle: string;
  heroImage: string;
  content: string;
  sections: {
    heading: string;
    body: string;
    image?: string;
    items?: { title: string; description: string; meta?: string; tag?: string; image?: string }[];
  }[];
  seoTitle?: string;
  seoDescription?: string;
  isPublished: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
