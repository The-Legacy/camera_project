import { Link } from 'react-router-dom';
import type { Photo } from '@shared/types';
import { toLocalFileUrl } from '@shared/localFileUrl';
import { EmptyState } from '@/components/EmptyState';
import { HeartIcon } from '@/components/icons';
import { formatDate, formatDateRange } from '@/utils/date';
import { useDashboardSummary } from './useDashboardSummary';

function StatTile({ value, label }: { value: number; label: string }) {
  return (
    <div className="border-border dark:border-border-dark dark:bg-surface-dark flex-1 rounded border bg-surface px-5 py-4">
      <div className="text-[28px] font-bold tracking-tight">{value.toLocaleString()}</div>
      <div className="text-muted dark:text-muted-dark mt-1 text-[12.5px]">{label}</div>
    </div>
  );
}

function SectionLabel({ children, meta }: { children: React.ReactNode; meta?: string }) {
  return (
    <div className="mb-3.5 flex items-baseline justify-between">
      <span className="text-faint dark:text-faint-dark text-[12.5px] font-bold uppercase tracking-wider">
        {children}
      </span>
      {meta && <span className="text-muted dark:text-muted-dark text-[12.5px]">{meta}</span>}
    </div>
  );
}

function PhotoThumb({ photo }: { photo: Photo }) {
  const src = photo.thumbnailPath ? toLocalFileUrl(photo.thumbnailPath) : toLocalFileUrl(photo.filepath);
  return (
    <div className="dark:bg-sunken-dark border-border dark:border-border-dark relative aspect-[4/3] overflow-hidden rounded-lg border bg-sunken">
      <img src={src} alt={photo.filename} loading="lazy" className="h-full w-full object-cover" />
      {photo.isFavorite && (
        <span className="absolute right-2 top-2 text-white drop-shadow">
          <HeartIcon filled width={14} height={14} />
        </span>
      )}
    </div>
  );
}

function TripCard({
  trip,
}: {
  trip: { id: number; name: string; locationName: string | null; startDate: string | null; endDate: string | null };
}) {
  return (
    <Link
      to={`/trips/${trip.id}`}
      className="border-border dark:border-border-dark dark:bg-surface-dark dark:hover:border-accent-dark mb-2.5 block rounded border bg-surface px-4.5 py-4 no-underline transition-colors hover:border-accent"
    >
      <div className="text-[14.5px] font-semibold">{trip.name}</div>
      <div className="text-muted dark:text-muted-dark text-[12.5px]">
        {trip.locationName ?? 'No location set'} · {formatDateRange(trip.startDate, trip.endDate)}
      </div>
    </Link>
  );
}

export function DashboardPage() {
  const { summary, loading, error } = useDashboardSummary();

  if (loading) {
    return <div className="max-w-[1100px] px-12 py-10" />;
  }

  if (error || !summary) {
    return (
      <div className="max-w-[1100px] px-12 py-10">
        <EmptyState title="Couldn't load your dashboard" body={error ?? 'Unknown error.'} />
      </div>
    );
  }

  const hasAnyData = summary.totalPhotos > 0 || summary.totalTrips > 0 || summary.totalBirdSpeciesRecorded > 0;
  const tripsToShow = summary.upcomingTrips.length > 0 ? summary.upcomingTrips : summary.recentTrips;

  return (
    <div className="max-w-[1100px] px-12 pb-16 pt-10">
      <header className="mb-8">
        <h1 className="mb-1 text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted dark:text-muted-dark text-[13.5px]">
          Your photography, trips, and birding at a glance.
        </p>
      </header>

      <div className="mb-10 flex gap-3.5">
        <StatTile value={summary.totalPhotos} label="Photos" />
        <StatTile value={summary.totalTrips} label="Trips" />
        <StatTile value={summary.totalBirdSpeciesRecorded} label="Bird species recorded" />
        <StatTile value={summary.favoritePhotoCount} label="Favorites" />
      </div>

      {!hasAnyData && (
        <div className="mb-9">
          <EmptyState
            title="Welcome to your photography companion"
            body="Nothing here yet — import photos from a folder, plan your first trip, or log a bird sighting to get started."
          />
        </div>
      )}

      <section className="mb-9">
        <SectionLabel meta={summary.recentPhotos.length > 0 ? `${summary.totalPhotos} total` : undefined}>
          Recent Photos
        </SectionLabel>
        {summary.recentPhotos.length === 0 ? (
          <EmptyState title="No photos yet" body="Import a folder of photos from the Photos section to see them here." />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
            {summary.recentPhotos.map((photo) => (
              <PhotoThumb key={photo.id} photo={photo} />
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-2 gap-8">
        <section>
          <SectionLabel>Trips</SectionLabel>
          {tripsToShow.length === 0 ? (
            <EmptyState title="Create your first trip" body="Plan a photography outing with goals, gear, and locations." />
          ) : (
            tripsToShow.map((trip) => <TripCard key={trip.id} trip={trip} />)
          )}
        </section>

        <section>
          <SectionLabel>Recently Recorded Birds</SectionLabel>
          {summary.recentSightings.length === 0 ? (
            <EmptyState title="Record your first bird sighting" body="Log species, location, and count from the Birds section." />
          ) : (
            <div>
              {summary.recentSightings.map((sighting) => (
                <div
                  key={sighting.id}
                  className="border-border dark:border-border-dark flex items-center justify-between border-b py-2.5 text-[13.5px] last:border-b-0"
                >
                  <span className="font-medium">{sighting.species.commonName}</span>
                  <span className="text-muted dark:text-muted-dark text-[12.5px]">
                    {sighting.locationName ?? 'Unknown location'} · {formatDate(sighting.date)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
