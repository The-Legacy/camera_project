import { useEffect, useState } from 'react';
import type { Photo } from '@shared/types';
import { toLocalFileUrl } from '@shared/localFileUrl';
import { EmptyState } from '@/components/EmptyState';
import { Modal } from '@/components/Modal';
import { photoService } from '@/services/photoService';

interface PhotoPickerModalProps {
  alreadyLinkedIds: Set<number>;
  onClose: () => void;
  onToggle: (photoId: number, linked: boolean) => void;
}

export function PhotoPickerModal({ alreadyLinkedIds, onClose, onToggle }: PhotoPickerModalProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [linked, setLinked] = useState(alreadyLinkedIds);

  useEffect(() => {
    photoService.list().then((list) => {
      setPhotos(list);
      setLoading(false);
    });
  }, []);

  const toggle = (photoId: number) => {
    const isLinked = linked.has(photoId);
    const next = new Set(linked);
    if (isLinked) next.delete(photoId);
    else next.add(photoId);
    setLinked(next);
    onToggle(photoId, !isLinked);
  };

  return (
    <Modal onClose={onClose}>
      <div className="dark:bg-surface-dark flex h-[70vh] w-[720px] max-w-[90vw] flex-col rounded-lg bg-surface p-6 shadow-card dark:shadow-card-dark">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add Photos to Trip</h2>
          <button type="button" onClick={onClose} className="text-muted dark:text-muted-dark text-[13.5px] font-medium">
            Done
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {!loading && photos.length === 0 && (
            <EmptyState title="No photos in your library yet" body="Import photos from the Photos section first." />
          )}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2.5">
            {photos.map((photo) => {
              const isLinked = linked.has(photo.id);
              const src = photo.thumbnailPath ? toLocalFileUrl(photo.thumbnailPath) : toLocalFileUrl(photo.filepath);
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => toggle(photo.id)}
                  className={`relative aspect-square overflow-hidden rounded-md border-2 ${
                    isLinked ? 'border-accent dark:border-accent-dark' : 'border-transparent'
                  }`}
                >
                  <img src={src} alt={photo.filename} className="h-full w-full object-cover" />
                  {isLinked && (
                    <span className="bg-accent dark:bg-accent-dark absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-white">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
