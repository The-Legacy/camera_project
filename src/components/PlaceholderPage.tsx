interface PlaceholderPageProps {
  title: string;
  description: string;
}

/** Used for sections whose data layer exists but whose UI ships in a later milestone. */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="max-w-xl px-12 py-10">
      <div className="text-accent dark:text-accent-dark mb-2.5 text-xs font-semibold uppercase tracking-wider">
        Coming up next
      </div>
      <h1 className="mb-3 text-2xl font-semibold">{title}</h1>
      <p className="text-muted dark:text-muted-dark text-sm leading-relaxed">{description}</p>
    </div>
  );
}
