import { FormEvent, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { fetchPublicSettings, updateAdminSettings } from '../../lib/api';

export function AdminSettingsPage() {
  const [defaultWhatsappNumber, setDefaultWhatsappNumber] = useState('');
  const [siteTitle, setSiteTitle] = useState('Ojana Trails');
  const [agencyEmail, setAgencyEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const data = await fetchPublicSettings();
        if (!active) return;
        setDefaultWhatsappNumber(data.defaultWhatsappNumber || '');
        setSiteTitle(data.siteTitle || 'Ojana Trails');
        setAgencyEmail(data.agencyEmail || '');
      } catch (err) {
        if (active) {
          console.error('Failed to load settings:', err);
          setError('Unable to load agency settings.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    setError(null);

    try {
      await updateAdminSettings({
        defaultWhatsappNumber,
        siteTitle,
        agencyEmail,
      });
      setSavedBanner(true);
    } catch (err) {
      console.error('Failed to update settings:', err);
      setError('Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="border-b border-[#0D0D0D]/15 pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
          [ CONFIGURATION ]
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-[#0D0D0D] sm:text-4xl">
          Agency Settings
        </h1>
      </div>

      {loading ? (
        <div className="mt-8 rounded-2xl border border-[#0D0D0D]/15 bg-white p-8 font-mono text-xs uppercase tracking-widest text-[#595852]">
          Loading settings...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl border border-[#0D0D0D]/20 bg-white p-6 sm:p-8"
        >
          {error && (
            <div className="rounded-xl border border-[#D96B43] bg-[#D96B43]/10 px-4 py-3 font-mono text-xs text-[#D96B43]">
              {error}
            </div>
          )}

          {savedBanner && (
            <div className="flex items-center gap-2 rounded-xl border border-[#0D0D0D] bg-[#E8A855]/20 px-4 py-3 font-mono text-xs font-semibold text-[#0D0D0D]">
              <Check className="h-4 w-4" />
              <span>Settings saved successfully.</span>
            </div>
          )}

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
              Default WhatsApp Number *
            </label>
            <input
              type="text"
              required
              value={defaultWhatsappNumber}
              onChange={(e) => setDefaultWhatsappNumber(e.target.value)}
              placeholder="+919800000000"
              className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-3 font-mono text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
            />
            <p className="mt-1.5 text-xs text-[#595852]">
              Used as the fallback concierge number for tours without a custom
              WhatsApp number.
            </p>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
              Site Title *
            </label>
            <input
              type="text"
              required
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-3 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
              Agency Email *
            </label>
            <input
              type="email"
              required
              value={agencyEmail}
              onChange={(e) => setAgencyEmail(e.target.value)}
              placeholder="concierge@ojanatrails.com"
              className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-3 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#E8A855] px-7 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0D0D0D] transition-colors hover:bg-[#D9963D] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
