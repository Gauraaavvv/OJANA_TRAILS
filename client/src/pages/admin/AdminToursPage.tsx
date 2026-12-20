import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Star, Trash2 } from 'lucide-react';
import {
  deleteAdminTour,
  fetchAdminTours,
  updateAdminTour,
} from '../../lib/api';
import type { Tour } from '../../types';

export function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Tour | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTours = async () => {
    try {
      setLoading(true);
      const res = await fetchAdminTours();
      setTours(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load admin tours:', err);
      setError('Unable to load tours.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTours();
  }, []);

  const handleToggleFeatured = async (tour: Tour) => {
    try {
      const updated = await updateAdminTour(tour._id, {
        isFeatured: !tour.isFeatured,
      });
      setTours((prev) =>
        prev.map((item) => (item._id === tour._id ? updated : item))
      );
    } catch (err) {
      console.error('Failed to toggle featured:', err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteAdminTour(deleteTarget._id);
      setTours((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      console.error('Failed to delete tour:', err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0D0D0D]/15 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
            [ INVENTORY ]
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-[#0D0D0D] sm:text-4xl">
            Manage Tours
          </h1>
        </div>

        <Link
          to="/admin/tours/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E8A855] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0D0D0D] transition-colors hover:bg-[#D9963D]"
        >
          <Plus className="h-4 w-4" />
          <span>New Trail</span>
        </Link>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="mt-8 rounded-2xl border border-[#0D0D0D]/15 bg-white p-8 font-mono text-xs uppercase tracking-widest text-[#595852]">
          Loading trails...
        </div>
      )}

      {!loading && error && (
        <div className="mt-8 rounded-2xl border border-[#D96B43] bg-[#D96B43]/10 p-6 font-mono text-xs text-[#D96B43]">
          {error}
        </div>
      )}

      {/* Tours Table */}
      {!loading && !error && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#0D0D0D]/20 bg-white">
          {tours.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-display text-xl font-bold text-[#0D0D0D]">
                No trails created yet.
              </p>
              <p className="mt-2 text-sm text-[#595852]">
                Click &ldquo;+ New Trail&rdquo; to publish your first drop.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#0D0D0D]/15 bg-[#F4F3EF] font-mono text-[11px] uppercase tracking-widest text-[#595852]">
                  <tr>
                    <th className="px-5 py-4">Trail</th>
                    <th className="px-5 py-4">Destination</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Duration</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Featured</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0D0D0D]/10">
                  {tours.map((tour) => (
                    <tr
                      key={tour._id}
                      className="transition-colors hover:bg-[#F4F3EF]/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={
                              tour.images[0] ||
                              'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=60'
                            }
                            alt={tour.title}
                            className="h-12 w-16 shrink-0 rounded-lg border border-[#0D0D0D]/15 object-cover"
                          />
                          <div>
                            <p className="font-display font-bold text-[#0D0D0D]">
                              {tour.title}
                            </p>
                            <p className="font-mono text-[11px] text-[#595852]">
                              /{tour.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#0D0D0D]/85">
                        {tour.destination}
                      </td>
                      <td className="px-5 py-4 font-mono font-semibold text-[#0D0D0D]">
                        ₹{tour.price.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#595852]">
                        {tour.durationDays}D
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                            tour.status === 'active'
                              ? 'bg-[#0D0D0D] text-[#E8A855]'
                              : 'border border-[#0D0D0D]/25 bg-[#F4F3EF] text-[#595852]'
                          }`}
                        >
                          {tour.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(tour)}
                          title="Toggle featured"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                            tour.isFeatured
                              ? 'border-[#E8A855] bg-[#E8A855]/20 text-[#0D0D0D]'
                              : 'border-[#0D0D0D]/20 text-[#595852] hover:border-[#0D0D0D]'
                          }`}
                        >
                          <Star
                            className={`h-3 w-3 ${
                              tour.isFeatured ? 'fill-[#E8A855] text-[#0D0D0D]' : ''
                            }`}
                          />
                          <span>{tour.isFeatured ? 'Yes' : 'No'}</span>
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/tours/${tour._id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0D0D0D]/20 px-3 py-1.5 font-mono text-xs font-semibold text-[#0D0D0D] transition-colors hover:border-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tour)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D96B43]/30 px-3 py-1.5 font-mono text-xs font-semibold text-[#D96B43] transition-colors hover:bg-[#D96B43] hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0D]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#0D0D0D] bg-white p-6 shadow-[8px_8px_0px_#0D0D0D]">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#D96B43]">
              Confirm Deletion
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#0D0D0D]">
              Delete &ldquo;{deleteTarget.title}&rdquo;?
            </h2>
            <p className="mt-2 text-sm text-[#595852]">
              This will permanently remove the trail from MongoDB and cannot be
              undone.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-full border border-[#0D0D0D]/25 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0D0D0D] hover:bg-[#F4F3EF]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-full bg-[#D96B43] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#0D0D0D]"
              >
                {deleting ? 'Deleting...' : 'Delete Trail'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
