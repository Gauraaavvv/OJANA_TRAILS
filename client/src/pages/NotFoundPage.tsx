import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[78vh] items-center justify-center bg-[#F4F3EF] px-6 pt-28 pb-20 text-[#0D0D0D]">
      <Helmet>
        <title>404 · Off The Map — Ojana Trails</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="w-full max-w-xl rounded-3xl border-2 border-[#0D0D0D] bg-white p-8 text-center shadow-[8px_8px_0px_#0D0D0D] sm:p-12">
        <span className="inline-block rounded-full bg-[#0D0D0D] px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#E8A855]">
          404 · OFF THE MAP
        </span>

        <h1 className="mt-6 font-display text-4xl font-extrabold uppercase leading-tight tracking-tight text-[#0D0D0D] sm:text-5xl">
          This Trail Doesn&apos;t Exist.
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#595852] sm:text-base">
          Looks like you wandered past the ridgeline. Head back to basecamp to
          explore our live small-group drops.
        </p>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#E8A855] px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0D0D0D] transition-colors hover:bg-[#D9963D]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
