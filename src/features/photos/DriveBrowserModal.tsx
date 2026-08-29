import { useEffect, useState } from 'react';
import type { DriveEntry } from '@shared/types';
import { EmptyState } from '@/components/EmptyState';
import { Modal } from '@/components/Modal';
import { googleDriveService } from '@/services/googleDriveService';

interface Crumb {
  id: string | undefined;
  name: string;
}

interface DriveBrowserModalProps {
  onClose: () => void;
  onImport: (fileIds: string[]) => Promise<void>;
}

export function DriveBrowserModal({ onClose, onImport }: DriveBrowserModalProps) {
  const [crumbs, setCrumbs] = useState<Crumb[]>([{ id: undefined, name: 'My Drive' }]);
  const [entries, setEntries] = useState<DriveEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [importing, setImporting] = useState(false);

  const currentFolderId = crumbs[crumbs.length - 1].id;

  useEffect(() => {
    setLoading(true);
    googleDriveService
      .listFolder(currentFolderId)
      .then((result) => {
        setEntries(result);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }, [currentFolderId]);

  const openFolder = (entry: DriveEntry) => {
    setCrumbs((prev) => [...prev, { id: entry.id, name: entry.name }]);
  };

  const goToCrumb = (index: number) => {
    setCrumbs((prev) => prev.slice(0, index + 1));
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      await onImport([...selected]);
    } finally {
      setImporting(false);
    }
  };

  const folders = entries.filter((e) => e.isFolder);
  const images = entries.filter((e) => !e.isFolder);

  return (
    <Modal onClose={onClose}>
      <div className="dark:bg-surface-dark flex h-[70vh] w-[720px] max-w-[90vw] flex-col rounded-lg bg-surface p-6 shadow-card dark:shadow-card-dark">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Import from Google Drive</h2>
          <button type="button" onClick={onClose} className="text-muted dark:text-muted-dark text-[13.5px] font-medium">
            Cancel
          </button>
        </div>

        <div className="text-muted dark:text-muted-dark mb-4 flex flex-wrap items-center gap-1 text-[12.5px]">
          {crumbs.map((crumb, index) => (
            <span key={crumb.id ?? 'root'} className="flex items-center gap-1">
              {index > 0 && <span>/</span>}
              <button
                type="button"
                onClick={() => goToCrumb(index)}
                className={index === crumbs.length - 1 ? 'text-ink dark:text-ink-dark font-medium' : 'hover:underline'}
              >
                {crumb.name}
              </button>
            </span>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {error && <EmptyState title="Couldn't load this folder" body={error} />}

          {!loading && !error && entries.length === 0 && (
            <EmptyState title="This folder is empty" body="No subfolders or images found here." />
          )}

          {folders.length > 0 && (
            <div className="mb-4 space-y-1">
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => openFolder(folder)}
                  className="hover:bg-sunken dark:hover:bg-sunken-dark flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px]"
                >
                  <span className="text-faint dark:text-faint-dark">📁</span>
                  {folder.name}
                </button>
              ))}
            </div>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
              {images.map((image) => {
                const isSelected = selected.has(image.id);
                return (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => toggleSelect(image.id)}
                    className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-md border-2 px-2 text-center ${
                      isSelected ? 'border-accent dark:border-accent-dark bg-accent/5 dark:bg-accent-dark/10' : 'border-transparent'
                    } dark:bg-sunken-dark bg-sunken`}
                  >
                    <span className="text-[22px]">🖼️</span>
                    <span className="line-clamp-2 text-[11px]">{image.name}</span>
                    {isSelected && (
                      <span className="bg-accent dark:bg-accent-dark absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-white">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-border dark:border-border-dark mt-4 flex items-center justify-between border-t pt-4">
          <span className="text-muted dark:text-muted-dark text-[13px]">
            {selected.size} photo{selected.size === 1 ? '' : 's'} selected
          </span>
          <button
            type="button"
            onClick={handleImport}
            disabled={selected.size === 0 || importing}
            className="bg-accent dark:bg-accent-dark rounded-lg px-4 py-2 text-[13.5px] font-medium text-white disabled:opacity-60"
          >
            {importing ? 'Importing…' : `Import ${selected.size > 0 ? selected.size : ''}`.trim()}
          </button>
        </div>
      </div>
    </Modal>
  );
}
