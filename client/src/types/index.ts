export interface ItineraryItem {
  day: number;
  title: string;
  description: string;
}

export type TourStatus = 'active' | 'draft';

export interface Tour {
  _id: string;
  title: string;
  slug: string;
  destination: string;
  price: number;
  durationDays: number;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  itinerary: ItineraryItem[];
  images: string[];
  isFeatured: boolean;
  status: TourStatus;
  whatsappNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export type AnalyticsEventType = 'page_view' | 'tour_view' | 'whatsapp_click';

export interface AnalyticsEventPayload {
  eventType: AnalyticsEventType;
  tourId?: string;
  metadata?: Record<string, unknown>;
}

export interface SiteSettings {
  _id: string;
  defaultWhatsappNumber: string;
  siteTitle: string;
  agencyEmail: string;
}

export interface ToursResponse {
  count: number;
  data: Tour[];
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  admin: AdminUser;
}

export type TourPayload = {
  title: string;
  slug?: string;
  destination: string;
  price: number;
  durationDays: number;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  itinerary: ItineraryItem[];
  images: string[];
  isFeatured: boolean;
  status: TourStatus;
  whatsappNumber?: string;
};
