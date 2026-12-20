import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin/tours" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/admin/tours', { replace: true });
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Invalid credentials. Please try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F3EF] px-4 py-12 text-[#0D0D0D]">
      <div className="w-full max-w-md rounded-3xl border-2 border-[#0D0D0D] bg-white p-8 shadow-[8px_8px_0px_#0D0D0D] sm:p-10">
        <div className="flex items-center justify-between border-b border-[#0D0D0D]/15 pb-5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E8A855]" />
            <span className="font-display text-lg font-extrabold uppercase tracking-tight">
              OJANA TRAILS
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E8A855]">
            <Lock className="h-3 w-3" />
            ADMIN
          </span>
        </div>

        <h1 className="mt-6 font-display text-3xl font-extrabold uppercase tracking-tight text-[#0D0D0D]">
          Sign In
        </h1>
        <p className="mt-1.5 text-sm text-[#595852]">
          Manage trail drops, itineraries, and concierge settings.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-[#D96B43] bg-[#D96B43]/10 px-4 py-3 font-mono text-xs text-[#D96B43]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ojanatrails.com"
              className="mt-2 w-full rounded-xl border border-[#0D0D0D]/25 bg-[#F4F3EF] px-4 py-3 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#0D0D0D] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-2 w-full rounded-xl border border-[#0D0D0D]/25 bg-[#F4F3EF] px-4 py-3 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#0D0D0D] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E8A855] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0D0D0D] transition-colors hover:bg-[#D9963D] disabled:opacity-60"
          >
            <span>{submitting ? 'Signing In...' : 'Enter Dashboard'}</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
