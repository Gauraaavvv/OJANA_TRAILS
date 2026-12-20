import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Lock, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Trips', hash: 'packages' },
  { label: 'Vibe', hash: 'vibe' },
  { label: 'Stories', hash: 'stories' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchorClick = (hash: string) => {
    setMobileOpen(false);

    if (location.pathname === '/') {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    navigate(`/#${hash}`);
  };

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4 sm:px-6">
      <div
        className={`mx-auto flex max-w-5xl items-center justify-between rounded-full border px-4 py-2.5 backdrop-blur-md transition-all duration-300 sm:px-6 ${
          scrolled
            ? 'border-white/20 bg-[#0D0D0D]/95 text-[#F4F3EF] shadow-[0_12px_36px_rgba(13,13,13,0.28)]'
            : 'border-white/15 bg-[#0D0D0D]/80 text-white shadow-[0_8px_30px_rgba(13,13,13,0.2)]'
        }`}
      >
        {/* Left: Wordmark + Live Dot */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 font-display text-sm font-extrabold uppercase tracking-tight text-white sm:text-base"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E8A855] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E8A855]" />
          </span>
          <span>OJANA TRAILS</span>
        </Link>

        {/* Center Links */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleAnchorClick(item.hash)}
              className="font-mono text-xs font-medium uppercase tracking-widest text-white/85 transition-colors hover:text-[#E8A855]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right CTA + Admin Icon */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/admin"
            title="Admin Portal"
            aria-label="Admin Portal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-[#E8A855] hover:text-[#E8A855]"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => handleAnchorClick('packages')}
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#E8A855] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#0D0D0D] transition-all duration-300 hover:bg-[#D9963D] hover:text-[#0D0D0D]"
          >
            <span>Plan Trip</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/admin"
            title="Admin Portal"
            aria-label="Admin Portal"
            onClick={() => setMobileOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-[#E8A855] hover:text-[#E8A855]"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-5xl rounded-2xl border border-white/15 bg-[#0D0D0D]/95 p-5 text-[#F4F3EF] shadow-xl backdrop-blur-md md:hidden">
          <nav className="flex flex-col divide-y divide-white/10">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleAnchorClick(item.hash)}
                className="py-3.5 text-left font-mono text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:text-[#E8A855]"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => handleAnchorClick('packages')}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#E8A855] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#0D0D0D] transition-colors hover:bg-[#D9963D] hover:text-[#0D0D0D]"
          >
            <span>Plan Trip</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </header>
  );
}
