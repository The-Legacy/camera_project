import { useState } from 'react';

export interface ChecklistItemVM {
  id: number;
  label: string;
  checked: boolean;
}

interface ChecklistProps {
  title: string;
  items: ChecklistItemVM[];
  placeholder: string;
  onAdd: (label: string) => void;
  onToggle: (id: number, checked: boolean) => void;
  onRemove: (id: number) => void;
}

export function Checklist({ title, items, placeholder, onAdd, onToggle, onRemove }: ChecklistProps) {
  const [draft, setDraft] = useState('');

  const submitDraft = () => {
    const label = draft.trim();
    if (!label) return;
    onAdd(label);
    setDraft('');
  };

  return (
    <section>
      <div className="text-faint dark:text-faint-dark mb-3 text-[12.5px] font-bold uppercase tracking-wider">{title}</div>

      <div className="mb-3 space-y-1">
        {items.length === 0 && <p className="text-muted dark:text-muted-dark text-[13px]">Nothing added yet.</p>}
        {items.map((item) => (
          <div key={item.id} className="group flex items-center gap-2.5 py-1">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => onToggle(item.id, e.target.checked)}
              className="accent-accent dark:accent-accent-dark h-4 w-4"
            />
            <span className={`flex-1 text-[13.5px] ${item.checked ? 'text-muted dark:text-muted-dark line-through' : ''}`}>
              {item.label}
            </span>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.label}`}
              className="text-muted dark:text-muted-dark opacity-0 transition-opacity hover:text-danger group-hover:opacity-100 dark:hover:text-danger-dark"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submitDraft();
            }
          }}
          placeholder={placeholder}
          className="border-border dark:border-border-dark dark:bg-bg-dark flex-1 rounded border bg-bg px-2.5 py-1.5 text-[13px] outline-none focus:border-accent dark:focus:border-accent-dark"
        />
        <button
          type="button"
          onClick={submitDraft}
          className="border-border dark:border-border-dark rounded border px-3 py-1.5 text-[13px] font-medium"
        >
          Add
        </button>
      </div>
    </section>
  );
}
