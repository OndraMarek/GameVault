import { useState } from 'react';
import { apiFetch, extractApiError } from '../lib/api';

interface SteamSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess: () => void;
}

function SteamSyncModalContent({
  onClose,
  onSaveSuccess,
}: Omit<SteamSyncModalProps, 'isOpen'>) {
  const [steamId, setSteamId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await apiFetch(
        `/api/steam/sync/${encodeURIComponent(steamId.trim())}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.ok) {
        onSaveSuccess();
        onClose();
      } else {
        setError(await extractApiError(response, 'Failed to sync with Steam.'));
      }
    } catch (err) {
      console.error('Failed to connect to backend:', err);
      setError('Could not connect to the backend.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-700/80 rounded-xl shadow-2xl p-6 w-full max-w-md text-left text-zinc-100">
        <h2 className="text-2xl font-bold mb-4 border-b border-zinc-800 pb-2">
          Sync with Steam
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-red-200 text-sm">
              {error}
            </div>
          )}

          <label className="flex flex-col text-sm font-medium">
            Steam ID (17-digit number):
            <input
              type="text"
              required
              value={steamId}
              onChange={(e) => setSteamId(e.target.value)}
              placeholder="e.g. 76561197960287930"
              className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400"
            />
          </label>

          <p className="text-xs text-zinc-400">
            Don't know your Steam ID? You can find it using{' '}
            <a
              href="https://steamid.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline hover:text-amber-300"
            >
              steamid.io
            </a>
            .
          </p>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded font-bold transition-colors shadow-lg disabled:opacity-50"
            >
              {isLoading ? 'Syncing...' : 'Sync'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SteamSyncModal(props: SteamSyncModalProps) {
  if (!props.isOpen) return null;
  return (
    <SteamSyncModalContent
      onClose={props.onClose}
      onSaveSuccess={props.onSaveSuccess}
    />
  );
}

export default SteamSyncModal;
