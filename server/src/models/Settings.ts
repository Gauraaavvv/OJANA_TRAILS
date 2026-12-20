import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  defaultWhatsappNumber: string;
  siteTitle: string;
  agencyEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    defaultWhatsappNumber: {
      type: String,
      required: true,
      trim: true,
    },
    siteTitle: {
      type: String,
      required: true,
      trim: true,
      default: 'Ojana Trails',
    },
    agencyEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Settings = mongoose.model<ISettings>('Settings', SettingsSchema);
