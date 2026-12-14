import mongoose, { Document, Schema } from 'mongoose';
import { isVisualDesign } from '../utils/visualDesign';

// Internal reserved section. No persisted schema fields or collections are added.
export const VISUAL_SECTION = '__tekniko_visual_design_v1__';

export interface IPage extends Document {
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
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  isSystem: boolean;
}

const pageSchema = new Schema<IPage>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    subtitle: { type: String, default: '' },
    heroImage: { type: String, default: '' },
    content: { type: String, default: '' },
    sections: [
      {
        heading: { type: String, default: '' },
        body: { type: String, default: '' },
        image: { type: String, default: '' },
        items: [
          {
            title: { type: String },
            description: { type: String },
            meta: { type: String },
            tag: { type: String },
            image: { type: String },
          },
        ],
      },
    ],
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    isPublished: { type: Boolean, default: true, index: true },
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Return normal legacy sections and a separate API-only design property.
pageSchema.set('toJSON', { transform: (_doc: unknown, ret: any) => {
  const sections = Array.isArray(ret.sections) ? ret.sections : [];
  const marker = sections.find((s: any) => s.heading === VISUAL_SECTION);
  ret.sections = sections.filter((s: any) => s.heading !== VISUAL_SECTION);
  if (marker) {
    try { const design: unknown = JSON.parse(marker.body); if (isVisualDesign(design)) ret.visualDesign = design; } catch { /* retain legacy content if corrupt */ }
  }
  return ret;
} });

export const Page = mongoose.model<IPage>('Page', pageSchema);
