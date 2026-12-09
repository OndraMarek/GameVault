import { useState, useEffect } from 'react';
import type { GameDetail } from '../pages/Home';

interface GameFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: GameDetail | null;
  onSaveSuccess: () => void;
}

interface IgdbSearchResult {
  id: number;
  title: string;
  coverImageUrl?: string | null;
  releaseDate?: string | null;
}

const PLATFORM_OPTIONS = [
  { value: 'Steam', label: 'Steam' },
  { value: 'EpicGames', label: 'Epic Games' },
  { value: 'PlayStation', label: 'PlayStation' },
  { value: 'Xbox', label: 'Xbox' },
  { value: 'GOG', label: 'GOG' },
  { value: 'Nintendo', label: 'Nintendo' },
  { value: 'UbisoftConnect', label: 'Ubisoft Connect' },
  { value: 'BattleNet', label: 'Battle.net' },
  { value: 'Other', label: 'Other' },
] as const;

const COMPLETION_OPTIONS = [
  'Backlog',
  'Played',
  'Completed',
] as const;

function GameFormModal({
  isOpen,
  onClose,
  initialData,
  onSaveSuccess,
}: GameFormModalProps) {
  const [title, setTitle] = useState('');
  const [selectedIgdbId, setSelectedIgdbId] = useState<number | null>(null);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [ownershipType, setOwnershipType] = useState<string>('Digital');
  const [completionStatus, setCompletionStatus] = useState<string>('Backlog');
  const [rating, setRating] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [coverUrl, setCoverUrl] = useState('');
  const [searchResults, setSearchResults] = useState<IgdbSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setSelectedIgdbId(initialData.igdbId ?? null);
      setPlatforms(initialData.platformNames);
      setOwnershipType(initialData.ownershipType || 'Digital');
      setCompletionStatus(initialData.completionStatus || 'Backlog');
      setRating(initialData.rating != null ? String(initialData.rating) : '');
      setNotes(initialData.notes || '');
      setCoverUrl(initialData.coverImageUrl || '');
    } else {
      setTitle('');
      setSelectedIgdbId(null);
      setPlatforms([]);
      setOwnershipType('Digital');
      setCompletionStatus('Backlog');
      setRating('');
      setNotes('');
      setCoverUrl('');
    }
    setSearchResults([]);
    setHasSearched(false);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleIgdbSearch = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setHasSearched(false);
    try {
      const response = await fetch(
        `https://localhost:7154/api/search/${encodeURIComponent(trimmed)}`,
      );
      if (response.ok) {
        const data: IgdbSearchResult[] = await response.json();
        setSearchResults(data);
        setHasSearched(true);
      }
    } catch (error) {
      console.error('Failed to search IGDB:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (result: IgdbSearchResult) => {
    setTitle(result.title);
    setSelectedIgdbId(result.id);
    if (result.coverImageUrl) {
      setCoverUrl(result.coverImageUrl);
    }
    setSearchResults([]);
    setHasSearched(false);
  };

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
      IgdbId: selectedIgdbId,
      Title: title,
      Platforms: platforms,
      OwnershipType: ownershipType,
      CompletionStatus: completionStatus,
      Rating: rating.trim() !== '' ? Number(rating) : null,
      Notes: notes.trim() !== '' ? notes.trim() : null,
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
          <div className="flex flex-col text-sm font-medium">
            <label htmlFor="game-title-input">Title:</label>
            <div className="mt-1 flex gap-2">
              <input
                id="game-title-input"
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setSelectedIgdbId(null);
                }}
                className="flex-1 p-2 rounded bg-sky-950 border border-sky-700 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={handleIgdbSearch}
                disabled={isSearching || !title.trim()}
                className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 rounded font-medium transition-colors whitespace-nowrap"
              >
                {isSearching ? 'Searching...' : 'Search IGDB'}
              </button>
            </div>
            {selectedIgdbId && (
              <span className="mt-1 text-xs text-cyan-300">
                Matched IGDB ID: {selectedIgdbId}
              </span>
            )}
            {searchResults.length > 0 && (
              <div className="mt-2 max-h-48 overflow-y-auto rounded bg-sky-950 border border-sky-700 divide-y divide-sky-800">
                {searchResults.map((result) => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => handleSelectSearchResult(result)}
                    className="w-full flex items-center gap-3 p-2 text-left hover:bg-sky-800 transition-colors"
                  >
                    {result.coverImageUrl ? (
                      <img
                        src={result.coverImageUrl}
                        alt={result.title}
                        className="w-8 h-12 object-cover rounded shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-12 bg-sky-800 rounded shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="font-medium truncate">{result.title}</div>
                      {result.releaseDate && (
                        <div className="text-xs text-sky-300">
                          {result.releaseDate}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {hasSearched && searchResults.length === 0 && (
              <span className="mt-1 text-xs text-amber-300">
                No IGDB matches found. Check spelling or try another title.
              </span>
            )}
          </div>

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

          <div className="flex flex-col text-sm font-medium">
            <span className="mb-2">Ownership:</span>
            <div className="grid grid-cols-3 gap-2">
              {(['Digital', 'Physical', 'Both'] as const).map((type) => (
                <label
                  key={type}
                  className="flex items-center justify-center gap-2 p-2 rounded bg-sky-950 border border-sky-700 cursor-pointer hover:border-cyan-400 transition-colors"
                >
                  <input
                    type="radio"
                    name="ownershipType"
                    value={type}
                    checked={ownershipType === type}
                    onChange={() => setOwnershipType(type)}
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col text-sm font-medium">
              Status:
              <select
                value={completionStatus}
                onChange={(e) => setCompletionStatus(e.target.value)}
                className="mt-1 p-2 rounded bg-sky-950 border border-sky-700 focus:outline-none focus:border-cyan-400"
              >
                {COMPLETION_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col text-sm font-medium">
              Rating (1-10):
              <input
                type="number"
                min={1}
                max={10}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                placeholder="Optional"
                className="mt-1 p-2 rounded bg-sky-950 border border-sky-700 focus:outline-none focus:border-cyan-400"
              />
            </label>
          </div>

          <label className="flex flex-col text-sm font-medium">
            Notes:
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional personal notes..."
              className="mt-1 p-2 rounded bg-sky-950 border border-sky-700 focus:outline-none focus:border-cyan-400 resize-none"
            />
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
