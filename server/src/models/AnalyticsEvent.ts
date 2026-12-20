import mongoose, { Document, Schema, Types } from 'mongoose';

export type AnalyticsEventType = 'page_view' | 'tour_view' | 'whatsapp_click';

export interface IAnalyticsEvent extends Document {
  eventType: AnalyticsEventType;
  tourId?: Types.ObjectId;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const AnalyticsEventSchema = new Schema<IAnalyticsEvent>(
  {
    eventType: {
      type: String,
      enum: ['page_view', 'tour_view', 'whatsapp_click'],
      required: true,
    },
    tourId: {
      type: Schema.Types.ObjectId,
      ref: 'Tour',
      required: false,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

AnalyticsEventSchema.index({ eventType: 1, createdAt: -1 });
AnalyticsEventSchema.index({ tourId: 1, createdAt: -1 });

export const AnalyticsEvent = mongoose.model<IAnalyticsEvent>(
  'AnalyticsEvent',
  AnalyticsEventSchema
);
