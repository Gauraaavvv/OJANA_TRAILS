import { DragEvent, FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Plus, Trash2, Upload } from 'lucide-react';
import {
  createAdminTour,
  fetchAdminTourById,
  updateAdminTour,
  uploadAdminImage,
} from '../../lib/api';
import type { ItineraryItem, TourStatus } from '../../types';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function AdminTourFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [destination, setDestination] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [durationDays, setDurationDays] = useState<number | ''>(5);
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [status, setStatus] = useState<TourStatus>('active');
  const [isFeatured, setIsFeatured] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');

  const [highlights, setHighlights] = useState<string[]>(['']);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([
    { day: 1, title: '', description: '' },
  ]);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadTour() {
      try {
        setLoading(true);
        const tour = await fetchAdminTourById(id!);
        if (!active) return;

        setTitle(tour.title);
        setSlug(tour.slug);
        setSlugManuallyEdited(true);
        setDestination(tour.destination);
        setPrice(tour.price);
        setDurationDays(tour.durationDays);
        setShortDescription(tour.shortDescription);
        setFullDescription(tour.fullDescription);
        setStatus(tour.status);
        setIsFeatured(tour.isFeatured);
        setWhatsappNumber(tour.whatsappNumber || '');
        setHighlights(tour.highlights.length > 0 ? tour.highlights : ['']);
        setItinerary(
          tour.itinerary.length > 0
            ? tour.itinerary
            : [{ day: 1, title: '', description: '' }]
        );
        setImages(tour.images);
      } catch (err) {
        if (active) {
          console.error('Failed to load tour:', err);
          setError('Unable to load trail for editing.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTour();
    return () => {
      active = false;
    };
  }, [id]);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugManuallyEdited) {
      setSlug(toSlug(value));
    }
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadAdminImage(file);
        uploadedUrls.push(url);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      console.error('Upload error:', err);
      setError('Image upload failed. Check file type/size and try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleUploadFiles(e.dataTransfer.files);
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleAddHighlight = () => setHighlights((prev) => [...prev, '']);

  const handleUpdateHighlight = (index: number, value: string) => {
    setHighlights((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleRemoveHighlight = (index: number) => {
    setHighlights((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddDay = () => {
    setItinerary((prev) => [
      ...prev,
      { day: prev.length + 1, title: '', description: '' },
    ]);
  };

  const handleUpdateDay = (
    index: number,
    field: 'title' | 'description',
    value: string
  ) => {
    setItinerary((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRemoveDay = (index: number) => {
    setItinerary((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({ ...item, day: idx + 1 }))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      title: title.trim(),
      slug: slug.trim() || toSlug(title),
      destination: destination.trim(),
      price: Number(price),
      durationDays: Number(durationDays),
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      status,
      isFeatured,
      whatsappNumber: whatsappNumber.trim() || undefined,
      highlights: highlights.map((h) => h.trim()).filter(Boolean),
      itinerary: itinerary
        .filter((d) => d.title.trim() || d.description.trim())
        .map((d, idx) => ({
          day: idx + 1,
          title: d.title.trim(),
          description: d.description.trim(),
        })),
      images,
    };

    try {
      if (isEditing && id) {
        await updateAdminTour(id, payload);
      } else {
        await createAdminTour(payload);
      }
      navigate('/admin/tours');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Unable to save trail.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-[#0D0D0D]/15 bg-white p-8 font-mono text-xs uppercase tracking-widest text-[#595852]">
        Loading trail details...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl pb-16">
      <Link
        to="/admin/tours"
        className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#0D0D0D]/70 hover:text-[#D96B43]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Tours</span>
      </Link>

      <div className="mt-4 border-b border-[#0D0D0D]/15 pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
          {isEditing ? '[ EDIT TRAIL ]' : '[ NEW DROP ]'}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-[#0D0D0D] sm:text-4xl">
          {isEditing ? title || 'Edit Trail' : 'Create New Trail'}
        </h1>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-[#D96B43] bg-[#D96B43]/10 px-4 py-3 font-mono text-xs text-[#D96B43]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        {/* Core Info */}
        <section className="space-y-5 rounded-2xl border border-[#0D0D0D]/20 bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold uppercase text-[#0D0D0D]">
            Basic Details
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Mist Over Ziro Valley"
                className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
                Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(toSlug(e.target.value));
                }}
                placeholder="mist-over-ziro-valley"
                className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 font-mono text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
                Destination *
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Arunachal Pradesh, India"
                className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={price}
                  onChange={(e) =>
                    setPrice(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  placeholder="18500"
                  className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 font-mono text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
                  Duration (Days) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={durationDays}
                  onChange={(e) =>
                    setDurationDays(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 font-mono text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
              Short Description (Card Teaser) *
            </label>
            <textarea
              required
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Pine-rimmed rice terraces and unhurried mornings..."
              className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
              Full Description *
            </label>
            <textarea
              required
              rows={4}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="Detailed editorial overview for the trail detail page..."
              className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TourStatus)}
                className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 font-mono text-xs uppercase outline-none focus:border-[#0D0D0D] focus:bg-white"
              >
                <option value="active">Active (Live)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D0D0D]">
                Custom WhatsApp (Optional)
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+919800000000"
                className="mt-2 w-full rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 font-mono text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#0D0D0D]"
                />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0D0D0D]">
                  Featured Drop
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Image Manager */}
        <section className="space-y-5 rounded-2xl border border-[#0D0D0D]/20 bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold uppercase text-[#0D0D0D]">
            Images
          </h2>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0D0D0D]/25 bg-[#F4F3EF] p-8 text-center transition-colors hover:border-[#0D0D0D]"
          >
            <Upload className="h-7 w-7 text-[#0D0D0D]/70" />
            <p className="mt-3 text-sm font-medium text-[#0D0D0D]">
              Drag &amp; drop images here, or select files
            </p>
            <label className="mt-4 cursor-pointer rounded-full bg-[#0D0D0D] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#E8A855] hover:bg-[#D96B43] hover:text-white">
              <span>{uploading ? 'Uploading...' : 'Choose Images'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={(e) => handleUploadFiles(e.target.files)}
                className="hidden"
              />
            </label>
          </div>

          {/* Paste URL */}
          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste an image URL (https://...)"
              className="flex-1 rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D0D0D] bg-white px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Add URL</span>
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {images.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="group relative overflow-hidden rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF]"
                >
                  <img
                    src={url}
                    alt={`Trail preview ${idx + 1}`}
                    className="h-28 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-2 right-2 rounded-full bg-[#0D0D0D]/85 p-1.5 text-white opacity-90 transition-colors hover:bg-[#D96B43]"
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Highlights Builder */}
        <section className="space-y-4 rounded-2xl border border-[#0D0D0D]/20 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase text-[#0D0D0D]">
              Highlights
            </h2>
            <button
              type="button"
              onClick={handleAddHighlight}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0D0D0D]/25 px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#0D0D0D] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Highlight</span>
            </button>
          </div>

          <div className="space-y-3">
            {highlights.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => handleUpdateHighlight(idx, e.target.value)}
                  placeholder="Private guided walk through Apatani terraces"
                  className="flex-1 rounded-xl border border-[#0D0D0D]/20 bg-[#F4F3EF] px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveHighlight(idx)}
                  className="rounded-xl border border-[#D96B43]/30 px-3 text-[#D96B43] hover:bg-[#D96B43] hover:text-white"
                  aria-label="Remove highlight"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Day-by-Day Itinerary Builder */}
        <section className="space-y-4 rounded-2xl border border-[#0D0D0D]/20 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase text-[#0D0D0D]">
              Day-by-Day Itinerary
            </h2>
            <button
              type="button"
              onClick={handleAddDay}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0D0D0D]/25 px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#0D0D0D] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Day</span>
            </button>
          </div>

          <div className="space-y-4">
            {itinerary.map((dayItem, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-[#0D0D0D]/15 bg-[#F4F3EF] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#0D0D0D] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E8A855]">
                    DAY {String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveDay(idx)}
                    className="font-mono text-xs font-semibold uppercase text-[#D96B43] hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <input
                  type="text"
                  value={dayItem.title}
                  onChange={(e) => handleUpdateDay(idx, 'title', e.target.value)}
                  placeholder="Day title (e.g., Arrival in the Pine Hills)"
                  className="w-full rounded-xl border border-[#0D0D0D]/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D]"
                />
                <textarea
                  rows={2}
                  value={dayItem.description}
                  onChange={(e) =>
                    handleUpdateDay(idx, 'description', e.target.value)
                  }
                  placeholder="Describe the day's route and experience..."
                  className="w-full rounded-xl border border-[#0D0D0D]/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#0D0D0D]"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-4">
          <Link
            to="/admin/tours"
            className="rounded-full border border-[#0D0D0D]/25 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#0D0D0D] hover:bg-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-full bg-[#E8A855] px-8 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0D0D0D] transition-colors hover:bg-[#D9963D] disabled:opacity-60"
          >
            {saving
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Publish Trail'}
          </button>
        </div>
      </form>
    </div>
  );
}
