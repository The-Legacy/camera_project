import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { NewTrip } from '@shared/types';
import { toLocalFileUrl } from '@shared/localFileUrl';
import { Checklist } from '@/components/Checklist';
import { EmptyState } from '@/components/EmptyState';
import { tripService } from '@/services/tripService';
import { formatDateRange } from '@/utils/date';
import { PhotoPickerModal } from './PhotoPickerModal';
import { TripFormModal } from './TripFormModal';
import { useTripDetail } from './useTripDetail';

const DEFAULT_GOAL_SUGGESTIONS = 'Sunrise landscape, wildlife, long exposure…';
const DEFAULT_GEAR_SUGGESTIONS = 'Camera body, batteries, SD card…';

export function TripDetailPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const id = Number(tripId);
  const navigate = useNavigate();
  const { trip, goals, gear, photos, loading, error, refetch } = useTripDetail(id);
  const [showEdit, setShowEdit] = useState(false);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [notes, setNotes] = useState<string | null>(null);

  if (loading) return <div className="max-w-[1000px] px-12 py-10" />;

  if (error || !trip) {
    return (
      <div className="max-w-[1000px] px-12 py-10">
        <EmptyState title="Trip not found" body={error ?? "This trip doesn't exist or was deleted."} />
      </div>
    );
  }

  const notesValue = notes ?? trip.notes ?? '';

  const handleUpdate = async (input: NewTrip) => {
    await tripService.update(id, input);
    setShowEdit(false);
    await refetch();
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${trip.name}"? This can't be undone.`)) return;
    await tripService.remove(id);
    navigate('/trips');
  };

  const saveNotes = async () => {
    if (notesValue === (trip.notes ?? '')) return;
    await tripService.update(id, { notes: notesValue || null });
    await refetch();
  };

  return (
    <div className="max-w-[1000px] px-12 pb-16 pt-10">
      <Link to="/trips" className="text-muted dark:text-muted-dark mb-4 inline-block text-[13px] no-underline hover:underline">
        ← All trips
      </Link>

      <header className="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 className="mb-1 text-2xl font-semibold">{trip.name}</h1>
          <p className="text-muted dark:text-muted-dark text-[13.5px]">
            {trip.locationName ?? 'No location set'} · {formatDateRange(trip.startDate, trip.endDate)}
          </p>
          {trip.description && <p className="mt-3 max-w-lg text-[13.5px]">{trip.description}</p>}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setShowEdit(true)}
            className="border-border dark:border-border-dark rounded-lg border px-3.5 py-2 text-[13px] font-medium"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="text-danger dark:text-danger-dark border-border dark:border-border-dark rounded-lg border px-3.5 py-2 text-[13px] font-medium"
          >
            Delete
          </button>
        </div>
      </header>

      <div className="mb-10 grid grid-cols-2 gap-10">
        <Checklist
          title="Photography Goals"
          items={goals.map((g) => ({ id: g.id, label: g.label, checked: g.isDone }))}
          placeholder={DEFAULT_GOAL_SUGGESTIONS}
          onAdd={async (label) => {
            await tripService.addGoal(id, label);
            await refetch();
          }}
          onToggle={async (goalId, checked) => {
            await tripService.toggleGoal(goalId, checked);
            await refetch();
          }}
          onRemove={async (goalId) => {
            await tripService.removeGoal(goalId);
            await refetch();
          }}
        />

        <Checklist
          title="Gear Checklist"
          items={gear.map((g) => ({ id: g.id, label: g.label, checked: g.isPacked }))}
          placeholder={DEFAULT_GEAR_SUGGESTIONS}
          onAdd={async (label) => {
            await tripService.addGear(id, label);
            await refetch();
          }}
          onToggle={async (gearId, checked) => {
            await tripService.toggleGear(gearId, checked);
            await refetch();
          }}
          onRemove={async (gearId) => {
            await tripService.removeGear(gearId);
            await refetch();
          }}
        />
      </div>

      <section className="mb-10">
        <label className="text-faint dark:text-faint-dark mb-3 block text-[12.5px] font-bold uppercase tracking-wider">
          Notes
        </label>
        <textarea
          value={notesValue}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={saveNotes}
          rows={3}
          placeholder="Anything worth remembering about this trip…"
          className="border-border dark:border-border-dark dark:bg-bg-dark w-full resize-none rounded border bg-bg px-3 py-2 text-[13.5px] outline-none focus:border-accent dark:focus:border-accent-dark"
        />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-faint dark:text-faint-dark text-[12.5px] font-bold uppercase tracking-wider">
            Photos from this trip
          </span>
          <button
            type="button"
            onClick={() => setShowPhotoPicker(true)}
            className="border-border dark:border-border-dark rounded border px-3 py-1.5 text-[12.5px] font-medium"
          >
            Add Photos
          </button>
        </div>

        {photos.length === 0 ? (
          <EmptyState title="No photos linked yet" body="Add photos from your library once you're back from the trip." />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
            {photos.map((photo) => {
              const src = photo.thumbnailPath ? toLocalFileUrl(photo.thumbnailPath) : toLocalFileUrl(photo.filepath);
              return (
                <div key={photo.id} className="dark:bg-sunken-dark relative aspect-square overflow-hidden rounded-lg bg-sunken">
                  <img src={src} alt={photo.filename} className="h-full w-full object-cover" />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showEdit && <TripFormModal initial={trip} onClose={() => setShowEdit(false)} onSubmit={handleUpdate} />}

      {showPhotoPicker && (
        <PhotoPickerModal
          alreadyLinkedIds={new Set(photos.map((p) => p.id))}
          onClose={() => {
            setShowPhotoPicker(false);
            refetch();
          }}
          onToggle={async (photoId, linked) => {
            if (linked) await tripService.addPhoto(id, photoId);
            else await tripService.removePhoto(id, photoId);
          }}
        />
      )}
    </div>
  );
}
