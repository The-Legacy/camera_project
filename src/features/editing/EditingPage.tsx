import { useEffect, useMemo, useState } from 'react';
import type { EditingDifficulty, EditingNote } from '@shared/types';
import { EmptyState } from '@/components/EmptyState';
import { useEditingNotes } from './useEditingNotes';

const CATEGORY_ORDER = ['Exposure', 'Composition', 'Color', 'Detail', 'Lightroom Basics', 'Photography Basics'];

const DIFFICULTY_STYLES: Record<EditingDifficulty, string> = {
  beginner: 'text-accent dark:text-accent-dark bg-accent/10 dark:bg-accent-dark/15',
  intermediate: 'text-star dark:text-star-dark bg-star/10 dark:bg-star-dark/15',
  advanced: 'text-danger dark:text-danger-dark bg-danger/10 dark:bg-danger-dark/15',
};

function DifficultyBadge({ difficulty }: { difficulty: EditingDifficulty }) {
  return (
    <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold capitalize ${DIFFICULTY_STYLES[difficulty]}`}>
      {difficulty}
    </span>
  );
}

function LessonDetail({ note }: { note: EditingNote }) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-2">
        <span className="text-faint dark:text-faint-dark text-[12px] font-semibold uppercase tracking-wider">
          {note.category}
        </span>
        <DifficultyBadge difficulty={note.difficulty} />
      </div>
      <h2 className="mb-5 text-[22px] font-semibold">{note.title}</h2>

      <div className="space-y-5">
        <div>
          <div className="text-muted dark:text-muted-dark mb-1.5 text-[12px] font-bold uppercase tracking-wider">
            Explanation
          </div>
          <p className="text-[13.5px] leading-relaxed">{note.explanation}</p>
        </div>

        <div>
          <div className="text-muted dark:text-muted-dark mb-1.5 text-[12px] font-bold uppercase tracking-wider">
            Why it matters
          </div>
          <p className="text-[13.5px] leading-relaxed">{note.whyItMatters}</p>
        </div>

        {note.whatToLookFor && (
          <div>
            <div className="text-muted dark:text-muted-dark mb-1.5 text-[12px] font-bold uppercase tracking-wider">
              What to look for
            </div>
            <p className="text-[13.5px] leading-relaxed">{note.whatToLookFor}</p>
          </div>
        )}

        {note.startingPoint && (
          <div className="border-accent dark:border-accent-dark bg-accent/5 dark:bg-accent-dark/10 rounded border-l-2 px-4 py-3">
            <div className="text-accent dark:text-accent-dark mb-1 text-[12px] font-bold uppercase tracking-wider">
              Suggested starting point
            </div>
            <p className="text-[13.5px] leading-relaxed">{note.startingPoint}</p>
            <p className="text-muted dark:text-muted-dark mt-2 text-[12px] italic">
              A starting point, not a universally correct value — always adjust by eye for the photo in front of you.
            </p>
          </div>
        )}

        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="bg-sunken dark:bg-sunken-dark text-muted dark:text-muted-dark rounded px-2 py-0.5 text-[11.5px]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function EditingPage() {
  const { notes, loading, error } = useEditingNotes();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const categories = useMemo(() => {
    const present = new Set(notes.map((n) => n.category));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    const rest = [...present].filter((c) => !CATEGORY_ORDER.includes(c)).sort();
    return [...ordered, ...rest];
  }, [notes]);

  useEffect(() => {
    if (!activeCategory && categories.length > 0) setActiveCategory(categories[0]);
  }, [categories, activeCategory]);

  const visibleNotes = useMemo(() => notes.filter((n) => n.category === activeCategory), [notes, activeCategory]);

  useEffect(() => {
    if (visibleNotes.length > 0 && !visibleNotes.some((n) => n.id === selectedId)) {
      setSelectedId(visibleNotes[0].id);
    }
  }, [visibleNotes, selectedId]);

  const selectedNote = notes.find((n) => n.id === selectedId) ?? null;

  if (loading) return <div className="px-12 py-10" />;

  if (error) {
    return (
      <div className="max-w-[700px] px-12 py-10">
        <EmptyState title="Couldn't load the editing guide" body={error} />
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="max-w-[700px] px-12 py-10">
        <EmptyState title="No lessons available" body="The editing guide content hasn't been seeded yet." />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="border-border dark:border-border-dark border-b px-12 pb-5 pt-10">
        <h1 className="mb-1 text-2xl font-semibold">Editing Guide</h1>
        <p className="text-muted dark:text-muted-dark text-[13.5px]">
          Photography and editing fundamentals — starting points to learn from, not rules to follow blindly.
        </p>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="border-border dark:border-border-dark w-[260px] shrink-0 overflow-y-auto border-r px-6 py-6">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium ${
                  activeCategory === category
                    ? 'bg-accent dark:bg-accent-dark text-white'
                    : 'bg-sunken dark:bg-sunken-dark text-muted dark:text-muted-dark'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            {visibleNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => setSelectedId(note.id)}
                className={`block w-full rounded-lg px-3 py-2.5 text-left text-[13px] ${
                  selectedId === note.id
                    ? 'bg-accent/10 dark:bg-accent-dark/15 text-accent dark:text-accent-dark font-medium'
                    : 'hover:bg-sunken dark:hover:bg-sunken-dark'
                }`}
              >
                {note.title}
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto px-12 py-8">
          <div className="max-w-[620px]">{selectedNote && <LessonDetail note={selectedNote} />}</div>
        </main>
      </div>
    </div>
  );
}
