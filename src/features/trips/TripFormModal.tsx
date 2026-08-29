import { useState } from 'react';
import type { NewTrip, Trip } from '@shared/types';
import { Modal } from '@/components/Modal';

interface TripFormModalProps {
  initial?: Trip;
  onClose: () => void;
  onSubmit: (input: NewTrip) => Promise<void>;
}

const inputClasses =
  'w-full rounded border border-border bg-bg px-3 py-2 text-[13.5px] outline-none focus:border-accent dark:border-border-dark dark:bg-bg-dark dark:focus:border-accent-dark';
const labelClasses = 'mb-1.5 block text-[12.5px] font-medium text-muted dark:text-muted-dark';

export function TripFormModal({ initial, onClose, onSubmit }: TripFormModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [locationName, setLocationName] = useState(initial?.locationName ?? '');
  const [startDate, setStartDate] = useState(initial?.startDate ?? '');
  const [endDate, setEndDate] = useState(initial?.endDate ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Give the trip a name.');
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        locationName: locationName.trim() || null,
        startDate: startDate || null,
        endDate: endDate || null,
        description: description.trim() || null,
        notes: notes.trim() || null,
        latitude: initial?.latitude ?? null,
        longitude: initial?.longitude ?? null,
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
        <h2 className="mb-5 text-lg font-semibold">{initial ? 'Edit Trip' : 'New Trip'}</h2>

        <div className="mb-4">
          <label className={labelClasses}>Name</label>
          <input
            autoFocus
            className={inputClasses}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Sleeping Bear Dunes"
          />
        </div>

        <div className="mb-4">
          <label className={labelClasses}>Location</label>
          <input
            className={inputClasses}
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="Empire, MI"
          />
        </div>

        <div className="mb-4 flex gap-3">
          <div className="flex-1">
            <label className={labelClasses}>Start date</label>
            <input type="date" className={inputClasses} value={startDate ?? ''} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="flex-1">
            <label className={labelClasses}>End date</label>
            <input type="date" className={inputClasses} value={endDate ?? ''} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>

        <div className="mb-4">
          <label className={labelClasses}>Description</label>
          <textarea
            className={inputClasses}
            rows={2}
            value={description ?? ''}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's the plan for this trip?"
          />
        </div>

        <div className="mb-5">
          <label className={labelClasses}>Notes</label>
          <textarea
            className={inputClasses}
            rows={2}
            value={notes ?? ''}
            onChange={(e) => setNotes(e.target.value)}
          />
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
            {saving ? 'Saving…' : initial ? 'Save Changes' : 'Create Trip'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
