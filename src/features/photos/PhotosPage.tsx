import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ImportProgress, Photo } from '@shared/types';
import { toLocalFileUrl } from '@shared/localFileUrl';
import { EmptyState } from '@/components/EmptyState';
import { FolderPlusIcon, HeartIcon } from '@/components/icons';
import { photoService } from '@/services/photoService';
import { useGoogleDriveStatus } from '@/features/settings/useGoogleDriveStatus';
import { DriveBrowserModal } from './DriveBrowserModal';
import { PhotoViewer } from './PhotoViewer';
import { usePhotos } from './usePhotos';

function PhotoTile({ photo, onClick }: { photo: Photo; onClick: () => void }) {
  const src = photo.thumbnailPath ? toLocalFileUrl(photo.thumbnailPath) : toLocalFileUrl(photo.filepath);
  return (
    <button
      type="button"
      onClick={onClick}
      className="dark:bg-sunken-dark border-border dark:border-border-dark group relative aspect-square overflow-hidden rounded-lg border bg-sunken text-left"
    >
      <img src={src} alt={photo.filename} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]" />
      {photo.isFavorite && (
        <span className="absolute right-2 top-2 text-white drop-shadow">
          <HeartIcon filled width={14} height={14} />
        </span>
      )}
      {photo.rating > 0 && (
        <span className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] font-medium text-white">
          {'★'.repeat(photo.rating)}
        </span>
      )}
    </button>
  );
}

export function PhotosPage() {
  const { photos, loading, error, refetch, updatePhoto } = usePhotos();
  const { status: driveStatus } = useGoogleDriveStatus();
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showDriveBrowser, setShowDriveBrowser] = useState(false);

  useEffect(() => window.importEvents.onProgress(setProgress), []);

  const handleImport = async () => {
    setImporting(true);
    setProgress(null);
    try {
      const result = await photoService.importFromFolder();
      if (result) {
        await refetch();
      }
    } finally {
      setImporting(false);
      setProgress(null);
    }
  };

  const handleImportFromDrive = async (fileIds: string[]) => {
    setImporting(true);
    setProgress(null);
    try {
      await photoService.importFromDrive(fileIds);
      setShowDriveBrowser(false);
      await refetch();
    } finally {
      setImporting(false);
      setProgress(null);
    }
  };

  const selectedPhoto = photos.find((p) => p.id === selectedId) ?? null;

  return (
    <div className="max-w-[1200px] px-12 pb-16 pt-10">
      <header className="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 className="mb-1 text-2xl font-semibold">Photos</h1>
          <p className="text-muted dark:text-muted-dark text-[13.5px]">
            {photos.length > 0 ? `${photos.length.toLocaleString()} photos` : 'Import a folder to start your library.'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {driveStatus?.connected ? (
            <button
              type="button"
              onClick={() => setShowDriveBrowser(true)}
              disabled={importing}
              className="border-border dark:border-border-dark rounded-lg border px-4 py-2.5 text-[13.5px] font-medium disabled:opacity-60"
            >
              Import from Drive
            </button>
          ) : (
            <Link
              to="/settings"
              className="text-muted dark:text-muted-dark self-center text-[12.5px] no-underline hover:underline"
            >
              Connect Google Drive
            </Link>
          )}
          <button
            type="button"
            onClick={handleImport}
            disabled={importing}
            className="bg-accent dark:bg-accent-dark flex items-center gap-2 rounded-lg px-4 py-2.5 text-[13.5px] font-medium text-white disabled:opacity-60"
          >
            <FolderPlusIcon width={16} height={16} />
            {importing ? 'Importing…' : 'Import Photos'}
          </button>
        </div>
      </header>

      {importing && (
        <div className="border-border dark:border-border-dark mb-8 rounded border px-4 py-3 text-[13px]">
          {progress && progress.total > 0 ? (
            <>
              Importing {progress.processed} of {progress.total}
              {progress.currentFilename ? ` — ${progress.currentFilename}` : ''}
              <div className="dark:bg-sunken-dark mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                <div
                  className="bg-accent dark:bg-accent-dark h-full rounded-full transition-all"
                  style={{ width: `${Math.round((progress.processed / progress.total) * 100)}%` }}
                />
              </div>
            </>
          ) : (
            'Scanning folder…'
          )}
        </div>
      )}

      {!loading && !error && photos.length === 0 && !importing && (
        <EmptyState
          title="No photos yet"
          body="Click Import Photos and choose a folder — supported formats are JPG, PNG, and WEBP. EXIF data and thumbnails are generated automatically."
        />
      )}

      {error && <EmptyState title="Couldn't load your photos" body={error} />}

      {photos.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
          {photos.map((photo) => (
            <PhotoTile key={photo.id} photo={photo} onClick={() => setSelectedId(photo.id)} />
          ))}
        </div>
      )}

      {selectedPhoto && (
        <PhotoViewer
          key={selectedPhoto.id}
          photo={selectedPhoto}
          onClose={() => setSelectedId(null)}
          onUpdate={updatePhoto}
        />
      )}

      {showDriveBrowser && (
        <DriveBrowserModal onClose={() => setShowDriveBrowser(false)} onImport={handleImportFromDrive} />
      )}
    </div>
  );
}
