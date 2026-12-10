import mongoose, { Document, Schema } from 'mongoose';

export interface IGallery extends Document {
  title: string;
  album: string;
  mediaType: 'image' | 'video';
  url: string;
  thumbnailUrl: string;
  caption: string;
  order: number;
  isActive: boolean;
}

const gallerySchema = new Schema<IGallery>(
  {
    title: { type: String, required: true, trim: true },
    album: { type: String, default: 'Campus & Labs', index: true },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    caption: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Gallery = mongoose.model<IGallery>('Gallery', gallerySchema);
