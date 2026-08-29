interface EmptyStateProps {
  title: string;
  body: string;
}

export function EmptyState({ title, body }: EmptyStateProps) {
  return (
    <div className="rounded border border-dashed border-border p-5 text-left dark:border-border-dark">
      <div className="mb-1 text-[13.5px] font-semibold">{title}</div>
      <div className="text-muted dark:text-muted-dark text-[13px]">{body}</div>
    </div>
  );
}
