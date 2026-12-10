import mongoose, { Document, Schema } from 'mongoose';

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

export const Page = mongoose.model<IPage>('Page', pageSchema);
