import { Link } from 'react-router-dom';
import { WhatsAppBookButton } from './WhatsAppBookButton';

interface FooterProps {
  defaultWhatsappNumber?: string;
}

export function Footer({ defaultWhatsappNumber }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/15 bg-[#0D0D0D] text-[#F4F3EF]">
      <div className="mx-auto max-w-7xl px-6 pt-20 pb-10 sm:px-10">
        {/* Top Grid */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/15 pb-16 md:grid-cols-12">
          <div className="md:col-span-6">
            <span className="inline-block rounded-full border border-[#E8A855]/40 bg-[#E8A855]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#E8A855]">
              Direct Concierge · Zero Middlemen
            </span>
            <h2 className="mt-6 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-[#F4F3EF] sm:text-5xl">
              GOT A TRAIL IN MIND? LET&apos;S LOCK IT IN.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F4F3EF]/70">
              No robotic forms, no 48-hour email waits. Ping our trip leads
              directly on WhatsApp for upcoming group drops or custom dates.
            </p>
            <div className="mt-8">
              <WhatsAppBookButton
                defaultWhatsappNumber={defaultWhatsappNumber}
                label="Chat on WhatsApp"
                variant="acid"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-5 md:col-start-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#F4F3EF]/50">
                Navigate
              </p>
              <ul className="mt-5 space-y-3 font-mono text-xs uppercase tracking-wider text-[#F4F3EF]/85">
                <li>
                  <Link to="/#packages" className="transition-colors hover:text-[#E8A855]">
                    All Drops
                  </Link>
                </li>
                <li>
                  <Link to="/#vibe" className="transition-colors hover:text-[#E8A855]">
                    The Vibe
                  </Link>
                </li>
                <li>
                  <Link to="/#stories" className="transition-colors hover:text-[#E8A855]">
                    Field Notes
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#F4F3EF]/50">
                Dispatch
              </p>
              <div className="mt-5 space-y-3 break-words font-mono text-xs text-[#F4F3EF]/80">
                <p>concierge@ojanatrails.com</p>
                <p className="text-[#F4F3EF]/50">MON – SAT · 09:30–18:30 IST</p>
                <p className="text-[#F4F3EF]/50">© {year} OJANA TRAILS</p>
              </div>
            </div>
          </div>
        </div>

        {/* Massive Full-Width Display Wordmark */}
        <div className="overflow-hidden pt-10 text-center">
          <p className="select-none whitespace-nowrap font-display text-[13vw] font-extrabold leading-[0.85] tracking-tighter text-[#F4F3EF] sm:text-[11vw]">
            OJANA TRAILS
          </p>
        </div>
      </div>
    </footer>
  );
}
