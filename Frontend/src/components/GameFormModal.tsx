import { useState, useEffect } from 'react';
import type { GameDetail } from '../pages/Home';

interface GameFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: GameDetail | null;
  onSaveSuccess: () => void;
}

const PLATFORM_OPTIONS = [
  { value: 'Steam', label: 'Steam' },
  { value: 'EpicGames', label: 'Epic Games' },
  { value: 'PlayStation', label: 'PlayStation' },
  { value: 'Xbox', label: 'Xbox' },
  { value: 'GOG', label: 'GOG' },
  { value: 'NintendoSwitch', label: 'Nintendo Switch' },
  { value: 'UbisoftConnect', label: 'Ubisoft Connect' },
  { value: 'Other', label: 'Other' },
] as const;

function GameFormModal({
  isOpen,
  onClose,
  initialData,
  onSaveSuccess,
}: GameFormModalProps) {
  const [title, setTitle] = useState('');
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [coverUrl, setCoverUrl] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setPlatforms(initialData.platformNames);
      setHasPlayed(initialData.hasPlayed);
      setCoverUrl(initialData.coverImageUrl || '');
    } else {
      setTitle('');
      setPlatforms([]);
      setHasPlayed(false);
      setCoverUrl('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const togglePlatform = (platform: string) => {
    setPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isEditing = !!initialData;

    const url = isEditing
      ? `https://localhost:7154/api/mygames/${initialData.id}`
      : `https://localhost:7154/api/mygames`;

    const method = isEditing ? 'PUT' : 'POST';

    const requestBody = {
      IgdbId: initialData?.igdbId || null,
      Title: title,
      Platforms: platforms,
      HasPlayed: hasPlayed,
      CoverImageUrl: coverUrl,
    };

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        onSaveSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Failed to connect to backend:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-sky-900 rounded-xl shadow-2xl p-6 w-full max-w-md text-left text-white">
        <h2 className="text-2xl font-bold mb-4 border-b border-sky-700 pb-2">
          {initialData ? 'Edit Game' : 'Add New Game'}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col text-sm font-medium">
            Title:
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 p-2 rounded bg-sky-950 border border-sky-700 focus:outline-none focus:border-cyan-400"
            />
          </label>

          <div className="flex flex-col text-sm font-medium">
            <span className="mb-2">Platforms:</span>
            <div className="grid grid-cols-2 gap-2">
              {PLATFORM_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center gap-2 p-2 rounded bg-sky-950 border border-sky-700 cursor-pointer hover:border-cyan-400 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={platforms.includes(option.value)}
                    onChange={() => togglePlatform(option.value)}
                    className="w-4 h-4 rounded bg-sky-900 border-sky-700"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex flex-row items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={hasPlayed}
              onChange={(e) => setHasPlayed(e.target.checked)}
              className="w-4 h-4 rounded bg-sky-950 border border-sky-700 focus:outline-none focus:border-cyan-400"
            />
            Has Played
          </label>

          {initialData && (
            <label className="flex flex-col text-sm font-medium">
              Cover Image URL:
              <input
                type="text"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="mt-1 p-2 rounded bg-sky-950 border border-sky-700 focus:outline-none focus:border-cyan-400"
              />
            </label>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold transition-colors shadow-lg"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GameFormModal;
