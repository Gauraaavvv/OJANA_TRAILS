import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import { WhatsAppBookButton } from '../components/WhatsAppBookButton';
import { fetchTourBySlug } from '../lib/api';
import type { Tour } from '../types';

interface TourDetailPageProps {
  defaultWhatsappNumber?: string;
}

export function TourDetailPage({ defaultWhatsappNumber }: TourDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [openDay, setOpenDay] = useState<number | null>(1);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImageIdx(0);
    setOpenDay(1);

    let active = true;

    async function loadTour() {
      if (!slug) {
        setError('Invalid trail URL.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await fetchTourBySlug(slug);
        if (active) {
          setTour(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          console.error('Failed to load tour:', err);
          setError('Trail not found or no longer active.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTour();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 pt-32 pb-24 sm:px-10">
        <div className="animate-pulse space-y-8">
          <div className="h-6 w-40 rounded bg-[#0D0D0D]/10" />
          <div className="h-[55vh] rounded-3xl bg-[#0D0D0D]/10" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="h-10 w-2/3 rounded bg-[#0D0D0D]/10" />
              <div className="h-24 w-full rounded bg-[#0D0D0D]/10" />
            </div>
            <div className="h-64 rounded-2xl bg-[#0D0D0D]/10 lg:col-span-4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !tour) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 pt-28 text-center">
        <span className="rounded-full border border-[#D96B43]/40 bg-[#D96B43]/10 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
          404 · TRAIL MISSING
        </span>
        <h1 className="mt-5 font-display text-4xl font-extrabold uppercase text-[#0D0D0D] sm:text-5xl">
          This route isn&apos;t on the map.
        </h1>
        <p className="mt-3 text-sm text-[#595852]">
          {error || 'The trail you are looking for may have been archived.'}
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F3EF] transition-colors hover:bg-[#D96B43]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Drops</span>
        </Link>
      </div>
    );
  }

  const gallery =
    tour.images.length > 0
      ? tour.images
      : [
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80',
        ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tour.title,
    description: tour.shortDescription,
    image: gallery[0],
    touristType: 'Small-group adventure & slow travel',
    itinerary: tour.itinerary.map((item) => ({
      '@type': 'ListItem',
      position: item.day,
      name: item.title,
      description: item.description,
    })),
    offers: {
      '@type': 'Offer',
      price: tour.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <div className="bg-[#F4F3EF] pb-28 text-[#0D0D0D] lg:pb-20">
      <Helmet>
        <title>{tour.title} — Ojana Trails</title>
        <meta name="description" content={tour.shortDescription} />
        <meta property="og:title" content={`${tour.title} — Ojana Trails`} />
        <meta property="og:description" content={tour.shortDescription} />
        <meta property="og:image" content={gallery[0]} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${tour.title} — Ojana Trails`} />
        <meta name="twitter:description" content={tour.shortDescription} />
        <meta name="twitter:image" content={gallery[0]} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <div className="mx-auto max-w-7xl px-6 pt-28 sm:px-10 sm:pt-32">
        {/* Back Breadcrumb */}
        <Link
          to="/#packages"
          className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#0D0D0D]/70 transition-colors hover:text-[#D96B43]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Trail Drops</span>
        </Link>

        {/* Title & Meta Header */}
        <div className="mt-6 flex flex-col gap-4 border-b border-[#0D0D0D]/20 pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E8A855]">
              <MapPin className="h-3 w-3" />
              {tour.destination}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D0D0D]/25 bg-white px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0D0D0D]">
              <Calendar className="h-3 w-3" />
              {tour.durationDays} Days
            </span>
          </div>

          <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#0D0D0D] sm:text-6xl">
            {tour.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#595852] sm:text-lg">
            {tour.shortDescription}
          </p>
        </div>

        {/* Editorial Hero Gallery */}
        <div className="mt-8">
          <div className="relative h-[46vh] overflow-hidden rounded-3xl border-2 border-[#0D0D0D] bg-[#0D0D0D] sm:h-[62vh]">
            <img
              src={gallery[activeImageIdx] || gallery[0]}
              alt={`${tour.title} view ${activeImageIdx + 1}`}
              className="h-full w-full object-cover transition-all duration-500"
            />
          </div>

          {gallery.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {gallery.map((imgUrl, index) => {
                const isSelected = index === activeImageIdx;
                return (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImageIdx(index)}
                    className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:h-24 sm:w-36 ${
                      isSelected
                        ? 'border-[#D96B43] opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${tour.title} thumbnail ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Content + Sticky Desktop Booking Card */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Content Column */}
          <div className="space-y-14 lg:col-span-8">
            {/* Overview */}
            <section>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
                [ 01 · THE BRIEF ]
              </p>
              <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-[#0D0D0D] sm:text-3xl">
                What This Trail Feels Like
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#0D0D0D]/85 sm:text-lg">
                {tour.fullDescription}
              </p>
            </section>

            {/* Highlights / What's Included */}
            {tour.highlights.length > 0 && (
              <section className="border-t border-[#0D0D0D]/20 pt-10">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
                  [ 02 · HIGHLIGHTS ]
                </p>
                <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-[#0D0D0D] sm:text-3xl">
                  Included On The Drop
                </h2>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {tour.highlights.map((highlight) => (
                    <div
                      key={highlight}
                      className="flex items-start gap-3 rounded-2xl border border-[#0D0D0D]/20 bg-white p-4"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0D0D0D] text-[#E8A855]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-sm font-medium leading-snug text-[#0D0D0D]">
                        {highlight}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Interactive Day-by-Day Itinerary */}
            {tour.itinerary.length > 0 && (
              <section className="border-t border-[#0D0D0D]/20 pt-10">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
                  [ 03 · ROUTE LOG ]
                </p>
                <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-[#0D0D0D] sm:text-3xl">
                  Day-by-Day Itinerary
                </h2>

                <div className="mt-6 divide-y divide-[#0D0D0D]/15 rounded-2xl border-2 border-[#0D0D0D] bg-white">
                  {tour.itinerary.map((item) => {
                    const isOpen = openDay === item.day;
                    const dayLabel = `DAY ${String(item.day).padStart(2, '0')}`;

                    return (
                      <div key={item.day} className="px-6 py-5">
                        <button
                          type="button"
                          onClick={() => setOpenDay(isOpen ? null : item.day)}
                          className="flex w-full items-center justify-between gap-4 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                            <span className="rounded-full bg-[#0D0D0D] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E8A855]">
                              {dayLabel}
                            </span>
                            <span className="font-display text-lg font-bold text-[#0D0D0D] sm:text-xl">
                              {item.title}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-[#0D0D0D] transition-transform duration-300 ${
                              isOpen ? 'rotate-180 text-[#D96B43]' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <p className="mt-4 pl-0 text-sm leading-relaxed text-[#595852] sm:pl-20 sm:text-base">
                            {item.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Sticky Booking Card (Desktop) */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28 rounded-3xl border border-white/15 bg-[#0D0D0D] p-7 text-[#F4F3EF] shadow-[10px_10px_0px_#D96B43]">
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#E8A855]">
                  INSTANT CONCIERGE
                </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#F4F3EF]/65">
                  {tour.durationDays}D / {tour.durationDays - 1}N
                </span>
              </div>

              <div className="mt-6">
                <p className="font-mono text-xs uppercase tracking-widest text-[#F4F3EF]/65">
                  Starting At
                </p>
                <p className="mt-1 font-mono text-4xl font-semibold text-[#F4F3EF]">
                  ₹{tour.price.toLocaleString('en-IN')}
                  <span className="ml-2 text-xs font-normal text-[#F4F3EF]/65">
                    / person
                  </span>
                </p>
              </div>

              <div className="mt-6 space-y-2.5 border-y border-white/15 py-5 font-mono text-xs text-[#F4F3EF]/85">
                <div className="flex justify-between">
                  <span className="text-[#F4F3EF]/50">DESTINATION</span>
                  <span>{tour.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F4F3EF]/50">GROUP SIZE</span>
                  <span>MAX 12 TRAVELLERS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F4F3EF]/50">BOOKING</span>
                  <span className="text-[#E8A855]">DIRECT WHATSAPP</span>
                </div>
              </div>

              <div className="mt-6">
                <WhatsAppBookButton
                  tour={tour}
                  defaultWhatsappNumber={defaultWhatsappNumber}
                  label="Book on WhatsApp"
                  variant="acid"
                  className="w-full py-4"
                />
              </div>

              <p className="mt-4 text-center font-mono text-[11px] text-[#F4F3EF]/55">
                Zero booking fee to inquire. Get upcoming dates &amp; slot
                counts immediately.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Fixed Bottom Booking Bar (Mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#0D0D0D] bg-[#F4F3EF]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#595852]">
              {tour.durationDays} Days · Per Person
            </p>
            <p className="font-mono text-lg font-bold text-[#0D0D0D]">
              ₹{tour.price.toLocaleString('en-IN')}
            </p>
          </div>
          <WhatsAppBookButton
            tour={tour}
            defaultWhatsappNumber={defaultWhatsappNumber}
            label="Book on WhatsApp"
            variant="signal"
            className="px-5 py-3"
          />
        </div>
      </div>
    </div>
  );
}
