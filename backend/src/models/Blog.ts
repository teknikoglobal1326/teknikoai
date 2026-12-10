import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBlog extends Document {
  title: string;
  slug: string;
  featuredImage: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  authorName: string;
  author?: Types.ObjectId;
  seoTitle: string;
  seoDescription: string;
  status: 'Draft' | 'Published';
  publishedAt?: Date;
  views: number;
}

const blogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    featuredImage: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    content: { type: String, required: true },
    category: { type: String, default: 'Technology', index: true },
    tags: [{ type: String }],
    authorName: { type: String, default: 'Editorial Team' },
    author: { type: Schema.Types.ObjectId, ref: 'User' },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    status: { type: String, enum: ['Draft', 'Published'], default: 'Draft', index: true },
    publishedAt: { type: Date },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Blog = mongoose.model<IBlog>('Blog', blogSchema);
