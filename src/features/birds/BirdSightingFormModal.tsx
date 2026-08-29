import { useEffect, useMemo, useState } from 'react';
import type { BirdSpecies, NewBirdSighting, Trip } from '@shared/types';
import { Modal } from '@/components/Modal';
import { tripService } from '@/services/tripService';

interface BirdSightingFormModalProps {
  species: BirdSpecies[];
  lockedSpeciesId?: number;
  onClose: () => void;
  onSubmit: (input: NewBirdSighting) => Promise<void>;
}

const inputClasses =
  'w-full rounded border border-border bg-bg px-3 py-2 text-[13.5px] outline-none focus:border-accent dark:border-border-dark dark:bg-bg-dark dark:focus:border-accent-dark';
const labelClasses = 'mb-1.5 block text-[12.5px] font-medium text-muted dark:text-muted-dark';

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function BirdSightingFormModal({ species, lockedSpeciesId, onClose, onSubmit }: BirdSightingFormModalProps) {
  const [speciesQuery, setSpeciesQuery] = useState('');
  const [speciesId, setSpeciesId] = useState<number | null>(lockedSpeciesId ?? null);
  const [date, setDate] = useState(todayDateString());
  const [locationName, setLocationName] = useState('');
  const [count, setCount] = useState('1');
  const [behavior, setBehavior] = useState('');
  const [notes, setNotes] = useState('');
  const [tripId, setTripId] = useState<string>('');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    tripService.list().then(setTrips);
  }, []);

  const lockedSpecies = lockedSpeciesId ? species.find((s) => s.id === lockedSpeciesId) : null;

  const filteredSpecies = useMemo(() => {
    if (lockedSpeciesId) return [];
    const q = speciesQuery.trim().toLowerCase();
    if (!q) return species.slice(0, 8);
    return species.filter((s) => s.commonName.toLowerCase().includes(q)).slice(0, 8);
  }, [species, speciesQuery, lockedSpeciesId]);

  const selectedSpecies = species.find((s) => s.id === speciesId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!speciesId) {
      setFormError('Choose a species.');
      return;
    }
    if (!date) {
      setFormError('Choose a date.');
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        speciesId,
        tripId: tripId ? Number(tripId) : null,
        date,
        locationName: locationName.trim() || null,
        latitude: null,
        longitude: null,
        count: Math.max(1, Number(count) || 1),
        behavior: behavior.trim() || null,
        notes: notes.trim() || null,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        className="dark:bg-surface-dark w-[440px] max-w-[90vw] rounded-lg bg-surface p-6 shadow-card dark:shadow-card-dark"
      >
        <h2 className="mb-5 text-lg font-semibold">Log Bird Sighting</h2>

        <div className="mb-4">
          <label className={labelClasses}>Species</label>
          {lockedSpecies ? (
            <div className="text-[13.5px] font-medium">{lockedSpecies.commonName}</div>
          ) : selectedSpecies ? (
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-medium">{selectedSpecies.commonName}</span>
              <button type="button" onClick={() => setSpeciesId(null)} className="text-muted dark:text-muted-dark text-[12.5px]">
                Change
              </button>
            </div>
          ) : (
            <div>
              <input
                autoFocus
                className={inputClasses}
                value={speciesQuery}
                onChange={(e) => setSpeciesQuery(e.target.value)}
                placeholder="Search species…"
              />
              {filteredSpecies.length > 0 && (
                <div className="border-border dark:border-border-dark mt-1.5 max-h-40 overflow-y-auto rounded border">
                  {filteredSpecies.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSpeciesId(s.id)}
                      className="hover:bg-sunken dark:hover:bg-sunken-dark block w-full px-3 py-1.5 text-left text-[13px]"
                    >
                      {s.commonName}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mb-4 flex gap-3">
          <div className="flex-1">
            <label className={labelClasses}>Date</label>
            <input type="date" className={inputClasses} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="w-24">
            <label className={labelClasses}>Count</label>
            <input type="number" min={1} className={inputClasses} value={count} onChange={(e) => setCount(e.target.value)} />
          </div>
        </div>

        <div className="mb-4">
          <label className={labelClasses}>Location</label>
          <input
            className={inputClasses}
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="Where did you see it?"
          />
        </div>

        <div className="mb-4">
          <label className={labelClasses}>Trip (optional)</label>
          <select className={inputClasses} value={tripId} onChange={(e) => setTripId(e.target.value)}>
            <option value="">None</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className={labelClasses}>Behavior (optional)</label>
          <input
            className={inputClasses}
            value={behavior}
            onChange={(e) => setBehavior(e.target.value)}
            placeholder="Feeding, nesting, calling…"
          />
        </div>

        <div className="mb-5">
          <label className={labelClasses}>Notes</label>
          <textarea className={inputClasses} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        {formError && <p className="text-danger dark:text-danger-dark mb-4 text-[13px]">{formError}</p>}

        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="border-border dark:border-border-dark rounded-lg border px-4 py-2 text-[13.5px] font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bg-accent dark:bg-accent-dark rounded-lg px-4 py-2 text-[13.5px] font-medium text-white disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Log Sighting'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
