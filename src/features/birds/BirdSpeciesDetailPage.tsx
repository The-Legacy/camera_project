import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { NewBirdSighting } from '@shared/types';
import { EmptyState } from '@/components/EmptyState';
import { birdService } from '@/services/birdService';
import { formatDate } from '@/utils/date';
import { BirdSightingFormModal } from './BirdSightingFormModal';
import { useSpeciesDetail } from './useSpeciesDetail';

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-border dark:border-border-dark dark:bg-surface-dark flex-1 rounded border bg-surface px-4 py-3">
      <div className="text-[18px] font-semibold">{value}</div>
      <div className="text-muted dark:text-muted-dark mt-0.5 text-[12px]">{label}</div>
    </div>
  );
}

export function BirdSpeciesDetailPage() {
  const { speciesId } = useParams<{ speciesId: string }>();
  const id = Number(speciesId);
  const { species, sightings, trips, loading, error, refetch } = useSpeciesDetail(id);
  const [showForm, setShowForm] = useState(false);

  const tripNameById = useMemo(() => new Map(trips.map((t) => [t.id, t.name])), [trips]);

  const locations = useMemo(() => {
    const set = new Set(sightings.map((s) => s.locationName).filter((v): v is string => !!v));
    return [...set];
  }, [sightings]);

  if (loading) return <div className="max-w-[800px] px-12 py-10" />;

  if (error || !species) {
    return (
      <div className="max-w-[800px] px-12 py-10">
        <EmptyState title="Species not found" body={error ?? "This species doesn't exist."} />
      </div>
    );
  }

  const sorted = [...sightings].sort((a, b) => (a.date < b.date ? 1 : -1));
  const firstSighting = sightings.length > 0 ? [...sightings].sort((a, b) => (a.date < b.date ? -1 : 1))[0] : null;
  const lastSighting = sorted[0] ?? null;

  const handleAddSighting = async (input: NewBirdSighting) => {
    await birdService.addSighting(input);
    setShowForm(false);
    await refetch();
  };

  return (
    <div className="max-w-[800px] px-12 pb-16 pt-10">
      <Link to="/birds" className="text-muted dark:text-muted-dark mb-4 inline-block text-[13px] no-underline hover:underline">
        ← Life list
      </Link>

      <header className="mb-6 flex items-start justify-between gap-6">
        <div>
          <h1 className="mb-0.5 text-2xl font-semibold">{species.commonName}</h1>
          {species.scientificName && <p className="text-muted dark:text-muted-dark text-[13.5px] italic">{species.scientificName}</p>}
          {species.family && <p className="text-faint dark:text-faint-dark mt-1 text-[12.5px]">{species.family}</p>}
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="bg-accent dark:bg-accent-dark shrink-0 rounded-lg px-4 py-2.5 text-[13.5px] font-medium text-white"
        >
          Log Sighting
        </button>
      </header>

      {sightings.length === 0 ? (
        <EmptyState title="Not recorded yet" body="Log your first sighting of this species to start tracking it." />
      ) : (
        <>
          <div className="mb-8 flex gap-3">
            <StatTile value={String(sightings.length)} label="Total sightings" />
            <StatTile value={formatDate(firstSighting!.date)} label="First sighting" />
            <StatTile value={formatDate(lastSighting!.date)} label="Most recent" />
            <StatTile value={String(locations.length)} label="Locations" />
          </div>

          <div className="text-faint dark:text-faint-dark mb-3 text-[12.5px] font-bold uppercase tracking-wider">
            Sightings
          </div>
          <div className="border-border dark:border-border-dark divide-border dark:divide-border-dark divide-y rounded-lg border">
            {sorted.map((sighting) => (
              <div key={sighting.id} className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-medium">{formatDate(sighting.date, true)}</span>
                  <span className="text-muted dark:text-muted-dark text-[12.5px]">
                    {sighting.count > 1 ? `${sighting.count} birds` : '1 bird'}
                  </span>
                </div>
                <div className="text-muted dark:text-muted-dark mt-0.5 text-[12.5px]">
                  {sighting.locationName ?? 'Unknown location'}
                  {sighting.tripId && tripNameById.has(sighting.tripId) ? ` · ${tripNameById.get(sighting.tripId)}` : ''}
                </div>
                {sighting.behavior && <div className="mt-1 text-[12.5px] italic">{sighting.behavior}</div>}
                {sighting.notes && <div className="mt-1 text-[12.5px]">{sighting.notes}</div>}
              </div>
            ))}
          </div>
        </>
      )}

      {showForm && (
        <BirdSightingFormModal species={[species]} lockedSpeciesId={species.id} onClose={() => setShowForm(false)} onSubmit={handleAddSighting} />
      )}
    </div>
  );
}
