import { useState } from 'react';
import type { Photo } from '@shared/types';
import { toLocalFileUrl } from '@shared/localFileUrl';
import { Modal } from '@/components/Modal';
import { StarRating } from '@/components/StarRating';
import { HeartIcon } from '@/components/icons';
import { photoService } from '@/services/photoService';
import { formatDate } from '@/utils/date';
import { formatAperture, formatCamera, formatDimensions, formatFocalLength, formatIso } from '@/utils/exifFormat';

interface PhotoViewerProps {
  photo: Photo;
  onClose: () => void;
  onUpdate: (id: number, patch: Partial<Photo>) => void;
}

function ExifRow({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between py-1.5 text-[13px]">
      <span className="text-muted dark:text-muted-dark">{label}</span>
      <span>{value}</span>
    </div>
  );
}

export function PhotoViewer({ photo, onClose, onUpdate }: PhotoViewerProps) {
  const [notes, setNotes] = useState(photo.notes ?? '');

  const toggleFavorite = () => {
    const next = !photo.isFavorite;
    onUpdate(photo.id, { isFavorite: next });
    photoService.setFavorite(photo.id, next).catch(() => onUpdate(photo.id, { isFavorite: !next }));
  };

  const setRating = (rating: number) => {
    onUpdate(photo.id, { rating });
    photoService.setRating(photo.id, rating).catch(() => onUpdate(photo.id, { rating: photo.rating }));
  };

  const saveNotes = () => {
    if (notes === (photo.notes ?? '')) return;
    onUpdate(photo.id, { notes });
    photoService.setNotes(photo.id, notes).catch(() => {});
  };

  return (
    <Modal onClose={onClose}>
      <div className="flex h-[80vh] w-[85vw] max-w-5xl overflow-hidden rounded-lg bg-black">
        <div className="flex flex-1 items-center justify-center bg-black">
          <img src={toLocalFileUrl(photo.filepath)} alt={photo.filename} className="max-h-full max-w-full object-contain" />
        </div>

        <div className="dark:bg-surface-dark flex w-[300px] shrink-0 flex-col overflow-y-auto bg-surface p-5">
          <div className="mb-1 break-all text-[13.5px] font-semibold">{photo.filename}</div>
          <div className="text-muted dark:text-muted-dark mb-4 text-[12.5px]">{formatDate(photo.dateTaken, true)}</div>

          <div className="mb-4 flex items-center gap-4">
            <button
              type="button"
              onClick={toggleFavorite}
              aria-label={photo.isFavorite ? 'Unfavorite' : 'Favorite'}
              className={photo.isFavorite ? 'text-danger dark:text-danger-dark' : 'text-muted dark:text-muted-dark'}
            >
              <HeartIcon filled={photo.isFavorite} width={20} height={20} />
            </button>
            <StarRating value={photo.rating} onChange={setRating} />
          </div>

          <div className="border-border dark:border-border-dark border-t pt-3">
            <ExifRow label="Camera" value={formatCamera(photo.cameraMake, photo.cameraModel)} />
            <ExifRow label="Lens" value={photo.lens} />
            <ExifRow label="Focal length" value={formatFocalLength(photo.focalLength)} />
            <ExifRow label="Aperture" value={formatAperture(photo.aperture)} />
            <ExifRow label="Shutter speed" value={photo.shutterSpeed} />
            <ExifRow label="ISO" value={formatIso(photo.iso)} />
            <ExifRow label="Dimensions" value={formatDimensions(photo.width, photo.height)} />
            {photo.latitude !== null && photo.longitude !== null && (
              <ExifRow label="Location" value={`${photo.latitude.toFixed(4)}, ${photo.longitude.toFixed(4)}`} />
            )}
          </div>

          <div className="border-border dark:border-border-dark mt-3 border-t pt-3">
            <label className="text-muted dark:text-muted-dark mb-1.5 block text-[12.5px] font-medium">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={saveNotes}
              rows={4}
              placeholder="Add a note about this photo…"
              className="border-border dark:border-border-dark dark:bg-bg-dark w-full resize-none rounded border bg-bg px-2.5 py-2 text-[13px] outline-none focus:border-accent dark:focus:border-accent-dark"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
