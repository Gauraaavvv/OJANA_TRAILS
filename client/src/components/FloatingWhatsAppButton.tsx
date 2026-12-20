import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { buildWhatsAppUrl } from './WhatsAppBookButton';

interface FloatingWhatsAppButtonProps {
  defaultWhatsappNumber?: string;
}

export function FloatingWhatsAppButton({
  defaultWhatsappNumber,
}: FloatingWhatsAppButtonProps) {
  const { pathname } = useLocation();
  const isTourDetail = pathname.startsWith('/tours/');
  const href = buildWhatsAppUrl(undefined, defaultWhatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Quick chat on WhatsApp"
      className={`group fixed right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#0D0D0D] bg-[#E8A855] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#D9963D] sm:right-6 ${
        isTourDetail ? 'bottom-24 lg:bottom-6' : 'bottom-6'
      }`}
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">Quick Chat</span>
    </a>
  );
}
