import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { NewBirdSighting } from '@shared/types';
import { EmptyState } from '@/components/EmptyState';
import { birdService } from '@/services/birdService';
import { formatDate } from '@/utils/date';
import { BirdSightingFormModal } from './BirdSightingFormModal';
import { useBirdsOverview } from './useBirdsOverview';

export function BirdsPage() {
  const { species, statsBySpeciesId, recordedSpeciesCount, loading, error, refetch } = useBirdsOverview();
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const filteredSpecies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return species;
    return species.filter(
      (s) => s.commonName.toLowerCase().includes(q) || (s.scientificName ?? '').toLowerCase().includes(q),
    );
  }, [species, query]);

  const handleAddSighting = async (input: NewBirdSighting) => {
    await birdService.addSighting(input);
    setShowForm(false);
    await refetch();
  };

  return (
    <div className="max-w-[900px] px-12 pb-16 pt-10">
      <header className="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 className="mb-1 text-2xl font-semibold">Bird Life List</h1>
          <p className="text-muted dark:text-muted-dark text-[13.5px]">
            {recordedSpeciesCount} of {species.length} species recorded
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="bg-accent dark:bg-accent-dark shrink-0 rounded-lg px-4 py-2.5 text-[13.5px] font-medium text-white"
        >
          Log Sighting
        </button>
      </header>

      {error && <EmptyState title="Couldn't load your birds" body={error} />}

      {!loading && !error && species.length === 0 && (
        <EmptyState title="No species available" body="The bird species reference list is empty." />
      )}

      {species.length > 0 && (
        <>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search species…"
            className="border-border dark:border-border-dark dark:bg-bg-dark mb-5 w-full rounded border bg-bg px-3 py-2 text-[13.5px] outline-none focus:border-accent dark:focus:border-accent-dark"
          />

          <div className="border-border dark:border-border-dark divide-border dark:divide-border-dark divide-y rounded-lg border">
            {filteredSpecies.map((s) => {
              const stats = statsBySpeciesId.get(s.id);
              return (
                <Link
                  key={s.id}
                  to={`/birds/${s.id}`}
                  className="hover:bg-sunken dark:hover:bg-sunken-dark flex items-center justify-between px-4 py-3 no-underline"
                >
                  <div>
                    <div className={`text-[13.5px] font-medium ${stats ? '' : 'text-muted dark:text-muted-dark'}`}>
                      {s.commonName}
                    </div>
                    {s.scientificName && (
                      <div className="text-faint dark:text-faint-dark text-[12px] italic">{s.scientificName}</div>
                    )}
                  </div>
                  {stats ? (
                    <div className="text-right">
                      <div className="text-accent dark:text-accent-dark text-[12.5px] font-semibold">
                        {stats.count} sighting{stats.count === 1 ? '' : 's'}
                      </div>
                      <div className="text-faint dark:text-faint-dark text-[11.5px]">Last seen {formatDate(stats.lastDate)}</div>
                    </div>
                  ) : (
                    <span className="text-faint dark:text-faint-dark text-[12px]">Not yet recorded</span>
                  )}
                </Link>
              );
            })}
            {filteredSpecies.length === 0 && (
              <div className="text-muted dark:text-muted-dark px-4 py-6 text-center text-[13px]">
                No species match “{query}”.
              </div>
            )}
          </div>
        </>
      )}

      {showForm && <BirdSightingFormModal species={species} onClose={() => setShowForm(false)} onSubmit={handleAddSighting} />}
    </div>
  );
}
