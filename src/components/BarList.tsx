export interface BarListItem {
  label: string;
  count: number;
}

interface BarListProps {
  items: BarListItem[];
  maxRows?: number;
}

export function BarList({ items, maxRows = 8 }: BarListProps) {
  const rows = items.slice(0, maxRows);
  const max = Math.max(...rows.map((r) => r.count), 1);

  return (
    <div className="space-y-2.5">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-3">
          <div className="w-28 shrink-0 truncate text-[12.5px]" title={row.label}>
            {row.label}
          </div>
          <div className="dark:bg-sunken-dark h-2 flex-1 overflow-hidden rounded-full bg-sunken">
            <div
              className="bg-accent dark:bg-accent-dark h-full rounded-full"
              style={{ width: `${Math.max((row.count / max) * 100, 3)}%` }}
            />
          </div>
          <div className="text-muted dark:text-muted-dark w-8 shrink-0 text-right text-[12px] tabular-nums">
            {row.count}
          </div>
        </div>
      ))}
    </div>
  );
}
