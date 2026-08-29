import { BarList } from '@/components/BarList';
import { EmptyState } from '@/components/EmptyState';
import { formatAperture, formatFocalLength, formatIso } from '@/utils/exifFormat';
import { formatMonth, formatRatingLabel } from './format';
import { useAnalytics } from './useAnalytics';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-border dark:border-border-dark dark:bg-surface-dark rounded-lg border bg-surface p-5">
      <div className="text-faint dark:text-faint-dark mb-4 text-[12px] font-bold uppercase tracking-wider">{title}</div>
      {children}
    </section>
  );
}

export function AnalyticsPage() {
  const { stats, loading, error } = useAnalytics();

  if (loading) return <div className="max-w-[1000px] px-12 py-10" />;

  if (error || !stats) {
    return (
      <div className="max-w-[1000px] px-12 py-10">
        <EmptyState title="Couldn't load analytics" body={error ?? 'Unknown error.'} />
      </div>
    );
  }

  if (stats.byMonth.length === 0) {
    return (
      <div className="max-w-[1000px] px-12 pb-16 pt-10">
        <header className="mb-8">
          <h1 className="mb-1 text-2xl font-semibold">Analytics</h1>
          <p className="text-muted dark:text-muted-dark text-[13.5px]">Statistics about your photography.</p>
        </header>
        <EmptyState
          title="No photos yet"
          body="Import photos from the Photos section to see statistics about your cameras, lenses, and shooting habits."
        />
      </div>
    );
  }

  const byMonth = stats.byMonth.map((r) => ({ label: formatMonth(r.month), count: r.count }));
  const byCamera = stats.byCamera.map((r) => ({ label: r.camera, count: r.count }));
  const byLens = stats.byLens.map((r) => ({ label: r.lens, count: r.count }));
  const byFocalLength = stats.byFocalLength.map((r) => ({ label: formatFocalLength(r.focalLength) ?? '—', count: r.count }));
  const byIso = stats.byIso.map((r) => ({ label: formatIso(r.iso) ?? '—', count: r.count }));
  const byAperture = stats.byAperture.map((r) => ({ label: formatAperture(r.aperture) ?? '—', count: r.count }));
  const byRating = [5, 4, 3, 2, 1, 0]
    .map((rating) => ({ rating, count: stats.byRating.find((r) => r.rating === rating)?.count ?? 0 }))
    .filter((r) => r.count > 0)
    .map((r) => ({ label: formatRatingLabel(r.rating), count: r.count }));
  const topLocations = stats.topLocations.map((r) => ({ label: r.locationName, count: r.count }));

  return (
    <div className="max-w-[1000px] px-12 pb-16 pt-10">
      <header className="mb-8">
        <h1 className="mb-1 text-2xl font-semibold">Analytics</h1>
        <p className="text-muted dark:text-muted-dark text-[13.5px]">Statistics about your photography.</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <Section title="Photos per Month">
          <BarList items={byMonth} maxRows={12} />
        </Section>

        <Section title="Ratings">
          {byRating.length > 0 ? <BarList items={byRating} /> : <EmptyStateInline text="No rated photos yet." />}
        </Section>

        <Section title="By Camera">
          {byCamera.length > 0 ? <BarList items={byCamera} /> : <EmptyStateInline text="No camera EXIF data found." />}
        </Section>

        <Section title="By Lens">
          {byLens.length > 0 ? <BarList items={byLens} /> : <EmptyStateInline text="No lens EXIF data found." />}
        </Section>

        <Section title="By Focal Length">
          {byFocalLength.length > 0 ? <BarList items={byFocalLength} /> : <EmptyStateInline text="No focal length EXIF data found." />}
        </Section>

        <Section title="By ISO">
          {byIso.length > 0 ? <BarList items={byIso} /> : <EmptyStateInline text="No ISO EXIF data found." />}
        </Section>

        <Section title="By Aperture">
          {byAperture.length > 0 ? <BarList items={byAperture} /> : <EmptyStateInline text="No aperture EXIF data found." />}
        </Section>

        <Section title="Most Photographed Locations">
          {topLocations.length > 0 ? (
            <BarList items={topLocations} />
          ) : (
            <EmptyStateInline text="Link photos to trips to see location stats." />
          )}
        </Section>
      </div>
    </div>
  );
}

function EmptyStateInline({ text }: { text: string }) {
  return <p className="text-muted dark:text-muted-dark text-[13px]">{text}</p>;
}
