import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { NewTrip, Trip } from '@shared/types';
import { EmptyState } from '@/components/EmptyState';
import { tripService } from '@/services/tripService';
import { formatDateRange } from '@/utils/date';
import { TripFormModal } from './TripFormModal';
import { useTrips } from './useTrips';

function TripCard({ trip }: { trip: Trip }) {
  return (
    <Link
      to={`/trips/${trip.id}`}
      className="border-border dark:border-border-dark dark:bg-surface-dark dark:hover:border-accent-dark block rounded-lg border bg-surface p-5 no-underline transition-colors hover:border-accent"
    >
      <div className="mb-1 text-[15px] font-semibold">{trip.name}</div>
      <div className="text-muted dark:text-muted-dark mb-3 text-[13px]">
        {trip.locationName ?? 'No location set'} · {formatDateRange(trip.startDate, trip.endDate)}
      </div>
      {trip.description && <p className="text-muted dark:text-muted-dark line-clamp-2 text-[13px]">{trip.description}</p>}
    </Link>
  );
}

export function TripsPage() {
  const { trips, loading, error, refetch } = useTrips();
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (input: NewTrip) => {
    await tripService.create(input);
    setShowForm(false);
    await refetch();
  };

  return (
    <div className="max-w-[1100px] px-12 pb-16 pt-10">
      <header className="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 className="mb-1 text-2xl font-semibold">Trips</h1>
          <p className="text-muted dark:text-muted-dark text-[13.5px]">
            {trips.length > 0 ? `${trips.length} trip${trips.length === 1 ? '' : 's'}` : 'Plan your next photography outing.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="bg-accent dark:bg-accent-dark shrink-0 rounded-lg px-4 py-2.5 text-[13.5px] font-medium text-white"
        >
          New Trip
        </button>
      </header>

      {error && <EmptyState title="Couldn't load your trips" body={error} />}

      {!loading && !error && trips.length === 0 && (
        <EmptyState title="Create your first trip" body="Plan a photography outing with goals, gear, and locations." />
      )}

      {trips.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      )}

      {showForm && <TripFormModal onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
    </div>
  );
}
