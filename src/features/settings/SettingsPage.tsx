import { useState } from 'react';
import { googleDriveService } from '@/services/googleDriveService';
import { useGoogleDriveStatus } from './useGoogleDriveStatus';

const inputClasses =
  'w-full rounded border border-border bg-bg px-3 py-2 text-[13.5px] outline-none focus:border-accent dark:border-border-dark dark:bg-bg-dark dark:focus:border-accent-dark';
const labelClasses = 'mb-1.5 block text-[12.5px] font-medium text-muted dark:text-muted-dark';

function GoogleDriveSettings() {
  const { status, loading, refetch } = useGoogleDriveStatus();
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [saving, setSaving] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading || !status) return null;

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await googleDriveService.setCredentials({ clientId, clientSecret });
      await refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleConnect = async () => {
    setError(null);
    setConnecting(true);
    try {
      await googleDriveService.connect();
      await refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    await googleDriveService.disconnect();
    await refetch();
  };

  return (
    <section className="border-border dark:border-border-dark dark:bg-surface-dark max-w-lg rounded-lg border bg-surface p-6">
      <h2 className="mb-1 text-[15px] font-semibold">Google Drive</h2>
      <p className="text-muted dark:text-muted-dark mb-5 text-[13px]">
        Import photos directly from a Google Drive folder. Read-only access — this app never modifies or deletes
        anything in your Drive.
      </p>

      {!status.credentialsConfigured && (
        <form onSubmit={handleSaveCredentials} className="mb-5 space-y-3">
          <div>
            <label className={labelClasses}>OAuth Client ID</label>
            <input
              className={inputClasses}
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxxxxxx.apps.googleusercontent.com"
            />
          </div>
          <div>
            <label className={labelClasses}>OAuth Client Secret</label>
            <input
              type="password"
              className={inputClasses}
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="GOCSPX-…"
            />
          </div>
          <button
            type="submit"
            disabled={saving || !clientId.trim() || !clientSecret.trim()}
            className="bg-accent dark:bg-accent-dark rounded-lg px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save Credentials'}
          </button>
          <p className="text-faint dark:text-faint-dark text-[12px]">
            From a "Desktop app" OAuth client in Google Cloud Console, with the Drive API enabled.
          </p>
        </form>
      )}

      {status.credentialsConfigured && (
        <div className="flex items-center justify-between">
          <div>
            {status.connected ? (
              <>
                <div className="text-[13.5px] font-medium">Connected</div>
                {status.email && <div className="text-muted dark:text-muted-dark text-[12.5px]">{status.email}</div>}
              </>
            ) : (
              <div className="text-muted dark:text-muted-dark text-[13.5px]">Not connected</div>
            )}
          </div>
          {status.connected ? (
            <button
              type="button"
              onClick={handleDisconnect}
              className="border-border dark:border-border-dark rounded-lg border px-3.5 py-2 text-[13px] font-medium"
            >
              Disconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting}
              className="bg-accent dark:bg-accent-dark rounded-lg px-3.5 py-2 text-[13px] font-medium text-white disabled:opacity-60"
            >
              {connecting ? 'Opening browser…' : 'Connect Google Drive'}
            </button>
          )}
        </div>
      )}

      {error && <p className="text-danger dark:text-danger-dark mt-3 text-[13px]">{error}</p>}
    </section>
  );
}

export function SettingsPage() {
  return (
    <div className="max-w-[700px] px-12 pb-16 pt-10">
      <header className="mb-8">
        <h1 className="mb-1 text-2xl font-semibold">Settings</h1>
        <p className="text-muted dark:text-muted-dark text-[13.5px]">App configuration and integrations.</p>
      </header>

      <GoogleDriveSettings />
    </div>
  );
}
