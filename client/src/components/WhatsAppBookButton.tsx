import { ArrowUpRight } from 'lucide-react';
import type { Tour } from '../types';

interface WhatsAppBookButtonProps {
  tour?: Tour;
  defaultWhatsappNumber?: string;
  label?: string;
  className?: string;
  variant?: 'signal' | 'dark' | 'acid' | 'outline';
}

const VARIANT_CLASSES: Record<NonNullable<WhatsAppBookButtonProps['variant']>, string> = {
  signal:
    'bg-[#D96B43] text-white border-[#D96B43] hover:bg-[#0D0D0D] hover:border-[#0D0D0D] hover:text-[#E8A855]',
  dark: 'bg-[#0D0D0D]/85 text-white border-white/30 hover:bg-[#D96B43] hover:border-[#D96B43] hover:text-white',
  acid: 'bg-[#E8A855] text-[#0D0D0D] border-[#E8A855] hover:bg-[#D9963D] hover:border-[#D9963D] hover:text-[#0D0D0D]',
  outline:
    'bg-[#0D0D0D]/80 text-white border-white/35 hover:bg-[#D96B43] hover:border-[#D96B43] hover:text-white',
};

export function buildWhatsAppUrl(
  tour?: Tour,
  defaultWhatsappNumber = '+919800000000'
): string {
  const rawNumber = tour?.whatsappNumber?.trim() || defaultWhatsappNumber;
  const cleanNumber = rawNumber.replace(/[^\d]/g, '') || '919800000000';

  const message = tour
    ? `Hey Ojana Trails! I'm interested in booking *${tour.title}* (${tour.durationDays} days, ₹${tour.price}). Can you share upcoming dates and slots?`
    : "Hey Ojana Trails! I'm looking to plan a trip with you. Can you share upcoming group drops and custom dates?";

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppBookButton({
  tour,
  defaultWhatsappNumber,
  label = 'Book on WhatsApp',
  className = '',
  variant = 'signal',
}: WhatsAppBookButtonProps) {
  const href = buildWhatsAppUrl(tour, defaultWhatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-center justify-center gap-2 rounded-full border px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}
