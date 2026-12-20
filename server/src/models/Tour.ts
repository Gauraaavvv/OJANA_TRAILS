import mongoose, { Document, Schema } from 'mongoose';

export interface IItineraryItem {
  day: number;
  title: string;
  description: string;
}

export type TourStatus = 'active' | 'draft';

export interface ITour extends Document {
  title: string;
  slug: string;
  destination: string;
  price: number;
  durationDays: number;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  itinerary: IItineraryItem[];
  images: string[];
  isFeatured: boolean;
  status: TourStatus;
  whatsappNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ItineraryItemSchema = new Schema<IItineraryItem>(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const TourSchema = new Schema<ITour>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    destination: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    shortDescription: { type: String, required: true, trim: true },
    fullDescription: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    itinerary: { type: [ItineraryItemSchema], default: [] },
    images: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'draft'],
      default: 'draft',
    },
    whatsappNumber: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
);

TourSchema.index({ status: 1, isFeatured: -1 });

export const Tour = mongoose.model<ITour>('Tour', TourSchema);
