import { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowUpRight,
  Compass,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { WhatsAppBookButton } from '../components/WhatsAppBookButton';
import { fetchActiveTours } from '../lib/api';
import type { Tour } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  defaultWhatsappNumber?: string;
}

const MARQUEE_TEXT =
  'OFFBEAT TRAILS ✦ SMALL GROUPS ✦ NO BORING ITINERARIES ✦ INSTANT WHATSAPP BOOKING ✦ ';

const BENTO_TILES = [
  {
    index: '01',
    title: 'Unfiltered Routes',
    copy: 'We skip the crowded viewpoints for forest ridgelines, backwater tributaries, and villages that aren’t on every reel.',
    icon: Compass,
    span: 'md:col-span-7',
  },
  {
    index: '02',
    title: 'Real Crew Energy',
    copy: 'Capped at 10–12 people per drop. Solo-friendly, zero awkward icebreakers, curated for curious travellers.',
    icon: Users,
    span: 'md:col-span-5',
  },
  {
    index: '03',
    title: 'Zero Middlemen — Direct WhatsApp Concierge',
    copy: 'Talk straight to the folks scouting the trail. Ask about gear, solo rooms, or custom dates in real time.',
    icon: MessageCircle,
    span: 'md:col-span-5',
  },
  {
    index: '04',
    title: 'Curated Stays',
    copy: 'Rammed-earth mountain homes, heritage spice bungalows, and cedar pavilions—never cookie-cutter chain hotels.',
    icon: Sparkles,
    span: 'md:col-span-7',
  },
];

const STORIES = [
  {
    handle: '@aanya.k',
    route: 'MIST OVER ZIRO VALLEY',
    stamp: 'DROP #04 · ARUNACHAL',
    quote:
      '“Went solo and came back with 9 new friends and zero desire to ever book a standard tour bus again. Waking up to mist in Ziro felt unreal.”',
    offset: 'md:translate-y-0',
  },
  {
    handle: '@rohan.raw',
    route: 'STONE & SILENCE IN SPITI',
    stamp: 'DROP #09 · HIMACHAL',
    quote:
      '“Booked the whole thing over a 5-minute WhatsApp chat. No hidden fees, insane stargazing in Langza, and our local guide knew every hidden monastery trail.”',
    offset: 'md:translate-y-4',
  },
  {
    handle: '@meera.v',
    route: 'CLOUD FORESTS OF MEGHALAYA',
    stamp: 'DROP #12 · MEGHALAYA',
    quote:
      '“Kayaking on glassy emerald water with zero tourist crowds around us—Ojana actually delivers on the ‘offbeat’ promise.”',
    offset: 'md:translate-y-1',
  },
];

export function HomePage({ defaultWhatsappNumber }: HomePageProps) {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<string>('ALL');

  const pageRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let active = true;

    async function loadTours() {
      try {
        setLoading(true);
        const res = await fetchActiveTours();
        if (active) {
          setTours(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          console.error('Failed to load tours:', err);
          setError('Could not load live trail drops right now.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTours();
    return () => {
      active = false;
    };
  }, []);

  const destinationFilters = useMemo(() => {
    const unique = Array.from(new Set(tours.map((t) => t.destination)));
    return ['ALL', ...unique];
  }, [tours]);

  const filteredTours = useMemo(() => {
    if (selectedDestination === 'ALL') return tours;
    return tours.filter((t) => t.destination === selectedDestination);
  }, [tours, selectedDestination]);

  // GSAP Hero Parallax + Stagger
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroImgRef.current) {
        gsap.to(heroImgRef.current, {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (loading || filteredTours.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.tour-card',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#packages',
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [loading, filteredTours]);

  const scrollToPackages = () => {
    const el = document.getElementById('packages');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div ref={pageRef} className="relative bg-[#F4F3EF] text-[#0D0D0D]">
      <Helmet>
        <title>Ojana Trails — Travel Beyond the Ordinary</title>
        <meta
          name="description"
          content="Small-group drops, hidden routes, zero tourist traps. Curated editorial expeditions across the Himalayas, Western Ghats, and offbeat South Asia."
        />
        <meta property="og:title" content="Ojana Trails — Travel Beyond the Ordinary" />
        <meta
          property="og:description"
          content="Small-group drops, hidden routes, zero tourist traps. Pick your trail and lock it in on WhatsApp."
        />
        <meta
          property="og:image"
          content="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80"
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Ojana Trails — Travel Beyond the Ordinary" />
        <meta
          name="twitter:description"
          content="Small-group drops, hidden routes, zero tourist traps. Pick your trail and lock it in on WhatsApp."
        />
        <meta
          name="twitter:image"
          content="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80"
        />
      </Helmet>

      {/* 1. Full-Bleed Kinetic Hero */}
      <section className="hero-section relative flex min-h-screen items-end overflow-hidden bg-[#0D0D0D] text-[#F4F3EF]">
        <img
          ref={heroImgRef}
          src="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2200&q=85"
          alt="High-altitude mountain ridge under dramatic twilight"
          className="absolute -top-12 left-0 h-[115%] w-full object-cover object-center will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/90 via-[#0D0D0D]/55 to-[#0D0D0D]/60" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-36 pb-14 sm:px-10 sm:pb-20">
          <div className="hero-stagger mb-5 inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-[#0D0D0D]/75 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#E8A855] backdrop-blur-sm sm:text-xs sm:tracking-widest">
            <span>2026 SEASON DROPS</span>
            <span className="text-white/40">•</span>
            <span>SMALL GROUPS ONLY</span>
          </div>

          <h1 className="hero-stagger max-w-5xl font-display text-[clamp(1.75rem,8.2vw,5.5rem)] font-extrabold uppercase leading-[0.95] tracking-tight text-[#F4F3EF]">
            TRAVEL BEYOND THE ORDINARY
          </h1>

          <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-[#F4F3EF]/90 sm:text-lg">
            Small-group drops, hidden routes, zero tourist traps. Pick your
            trail and lock it in on WhatsApp.
          </p>

          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToPackages}
              className="group inline-flex items-center gap-2 rounded-full bg-[#E8A855] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0D0D0D] transition-all duration-300 hover:bg-[#D9963D] hover:text-[#0D0D0D]"
            >
              <span>Explore Drops</span>
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>

            <WhatsAppBookButton
              defaultWhatsappNumber={defaultWhatsappNumber}
              label="Chat on WhatsApp"
              variant="dark"
            />
          </div>

          {/* Floating Bottom-Right Mini Ticket Card */}
          <div className="hero-stagger mt-10 hidden justify-end sm:flex md:mt-0">
            <button
              type="button"
              onClick={scrollToPackages}
              className="inline-flex items-center gap-4 rounded-2xl border border-white/25 bg-[#0D0D0D]/80 px-4 py-3 text-left backdrop-blur-md transition-colors hover:border-[#E8A855]"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#E8A855]">
                  LIVE ARCHIVE · 06 TRAILS
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#F4F3EF]/85">
                  27.5530° N, 93.8166° E
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 font-mono text-xs text-white">
                ↓
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Infinite Marquee Ticker */}
      <div className="overflow-hidden border-y border-white/15 bg-[#0D0D0D] py-4 text-[#E8A855]">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em]">
            {MARQUEE_TEXT}
            {MARQUEE_TEXT}
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em]">
            {MARQUEE_TEXT}
            {MARQUEE_TEXT}
          </span>
        </div>
      </div>

      {/* 3. Section 1 — Curated Trails (Light #F4F3EF) */}
      <section id="packages" className="bg-[#F4F3EF] py-20 text-[#0D0D0D] sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-[#0D0D0D]/20 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
                [ 01 · THE DROPS ]
              </p>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[#0D0D0D] sm:text-5xl">
                Curated Trails
              </h2>
            </div>

            {/* Interactive Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {destinationFilters.map((dest) => {
                const isActive = selectedDestination === dest;
                return (
                  <button
                    key={dest}
                    type="button"
                    onClick={() => setSelectedDestination(dest)}
                    className={`rounded-full border px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${isActive
                      ? 'border-[#0D0D0D] bg-[#0D0D0D] text-[#E8A855]'
                      : 'border-[#0D0D0D]/25 bg-white text-[#0D0D0D] hover:border-[#0D0D0D] hover:bg-[#0D0D0D]/5'
                      }`}
                  >
                    {dest}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading && (
            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl border border-[#0D0D0D]/20 bg-white"
                >
                  <div className="h-80 bg-[#0D0D0D]/10" />
                  <div className="space-y-3 p-6">
                    <div className="h-5 w-3/4 rounded bg-[#0D0D0D]/10" />
                    <div className="h-4 w-full rounded bg-[#0D0D0D]/10" />
                    <div className="h-8 w-1/2 rounded bg-[#0D0D0D]/10" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="mt-12 rounded-2xl border-2 border-[#D96B43] bg-[#D96B43]/10 p-8 text-center">
              <p className="font-mono text-sm font-semibold text-[#0D0D0D]">
                {error}
              </p>
            </div>
          )}

          {/* Tours Grid */}
          {!loading && !error && (
            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour, idx) => (
                <Link
                  key={tour._id}
                  to={`/tours/${tour.slug}`}
                  className={`tour-card group flex flex-col overflow-hidden rounded-2xl border border-[#0D0D0D]/20 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#0D0D0D] hover:shadow-[8px_8px_0px_#0D0D0D] ${idx % 3 === 1 ? 'lg:translate-y-4' : ''
                    }`}
                >
                  {/* Tall Editorial Image */}
                  <div className="relative h-80 overflow-hidden bg-[#0D0D0D]">
                    <img
                      src={
                        tour.images[0] ||
                        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80'
                      }
                      alt={tour.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/70 via-transparent to-transparent" />

                    {/* Top-left monospace pill badge */}
                    <span className="absolute top-4 left-4 rounded-full border border-white/25 bg-[#0D0D0D]/85 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
                      {tour.durationDays}D / {tour.destination}
                    </span>

                    {tour.isFeatured && (
                      <span className="absolute top-4 right-4 rounded-full bg-[#E8A855] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0D0D0D]">
                        FEATURED
                      </span>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-display text-2xl font-bold leading-tight text-[#0D0D0D] transition-colors group-hover:text-[#D96B43]">
                        {tour.title}
                      </h3>
                      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#595852]">
                        {tour.shortDescription}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#0D0D0D]/15 pt-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#595852]">
                          Per Person
                        </p>
                        <p className="font-mono text-lg font-bold text-[#0D0D0D]">
                          ₹{tour.price.toLocaleString('en-IN')}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D0D0D]/25 bg-[#F4F3EF] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#0D0D0D] transition-colors group-hover:border-[#0D0D0D] group-hover:bg-[#0D0D0D] group-hover:text-[#E8A855]">
                        <span>See the trail</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Section 2 — Why Ojana / Built Different (High-Contrast Dark #0D0D0D) */}
      <section id="vibe" className="bg-[#0D0D0D] py-20 text-[#F4F3EF] sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 border-b border-white/15 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#E8A855]">
                [ 02 · WHY OJANA ]
              </p>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[#F4F3EF] sm:text-5xl">
                Built Different
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#F4F3EF]/75">
              No giant coach buses, no buffet lineups, no generic tourist
              checklists. Just raw landscapes and good company.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {BENTO_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <div
                  key={tile.index}
                  className={`${tile.span} flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161616] p-8 text-[#F4F3EF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E8A855]/50`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#E8A855]">
                      {tile.index} / OJANA CODE
                    </span>
                    <Icon className="h-5 w-5 text-[#E8A855]" />
                  </div>

                  <div className="mt-12">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#F4F3EF] sm:text-3xl">
                      {tile.title}
                    </h3>
                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#F4F3EF]/75">
                      {tile.copy}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Section 3 — Traveler Stories (Light #F4F3EF with Crisp White Cards) */}
      <section id="stories" className="bg-[#F4F3EF] py-20 text-[#0D0D0D] sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="mb-12">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
              [ 03 · FIELD NOTES ]
            </p>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[#0D0D0D] sm:text-5xl">
              From The Crew
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STORIES.map((story) => (
              <div
                key={story.handle}
                className={`${story.offset} flex flex-col justify-between rounded-2xl border-2 border-[#0D0D0D] bg-white p-6 shadow-[4px_4px_0px_#0D0D0D]`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#0D0D0D]/15 pb-3">
                    <span className="font-mono text-xs font-bold text-[#0D0D0D]">
                      {story.handle}
                    </span>
                    <span className="rounded-full bg-[#0D0D0D] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E8A855]">
                      {story.stamp}
                    </span>
                  </div>
                  <p className="mt-5 text-base leading-relaxed text-[#0D0D0D]">
                    {story.quote}
                  </p>
                </div>

                <p className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#595852]">
                  TRAIL · {story.route}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
