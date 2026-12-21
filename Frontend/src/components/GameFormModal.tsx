import { useState } from 'react';
import { apiFetch, extractApiError } from '../lib/api';
import type { GameDetail } from '../types';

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

function GameFormModalContent({
  onClose,
  initialData,
  onSaveSuccess,
}: Omit<GameFormModalProps, 'isOpen'>) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [selectedIgdbId, setSelectedIgdbId] = useState<number | null>(
    initialData?.igdbId ?? null,
  );
  const [platforms, setPlatforms] = useState<string[]>(
    initialData?.platformNames ?? [],
  );
  const [ownershipType, setOwnershipType] = useState<string>(
    initialData?.ownershipType || 'Digital',
  );
  const [completionStatus, setCompletionStatus] = useState<string>(
    initialData?.completionStatus || 'Backlog',
  );
  const [rating, setRating] = useState<string>(
    initialData?.rating != null ? String(initialData.rating) : '',
  );
  const [notes, setNotes] = useState<string>(initialData?.notes || '');
  const [coverUrl, setCoverUrl] = useState(initialData?.coverImageUrl || '');
  const [searchResults, setSearchResults] = useState<IgdbSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleIgdbSearch = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setHasSearched(false);
    try {
      const response = await apiFetch(
        `/api/igdb/search/${encodeURIComponent(trimmed)}`,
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
    setSubmitError(null);
    setIsSaving(true);

    const isEditing = !!initialData;

    const path = isEditing
      ? `/api/mygames/${initialData.id}`
      : `/api/mygames`;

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
      const response = await apiFetch(path, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        onSaveSuccess();
        onClose();
      } else {
        setSubmitError(await extractApiError(response, 'Failed to save game.'));
      }
    } catch (error) {
      console.error('Failed to connect to backend:', error);
      setSubmitError('Could not connect to the backend.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700/80 rounded-xl shadow-2xl p-6 w-full max-w-md text-left text-zinc-100 my-auto">
        <h2 className="text-2xl font-bold mb-4 border-b border-zinc-800 pb-2">
          {initialData ? 'Edit Game' : 'Add New Game'}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {submitError && (
            <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-red-200 text-sm">
              {submitError}
            </div>
          )}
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
                className="flex-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleIgdbSearch}
                disabled={isSearching || !title.trim()}
                className="px-3 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 rounded font-medium transition-colors whitespace-nowrap"
              >
                {isSearching ? 'Searching...' : 'Search IGDB'}
              </button>
            </div>
            {selectedIgdbId && (
              <span className="mt-1 text-xs text-amber-300">
                Matched IGDB ID: {selectedIgdbId}
              </span>
            )}
            {searchResults.length > 0 && (
              <div className="mt-2 max-h-48 overflow-y-auto rounded bg-zinc-950 border border-zinc-700 divide-y divide-zinc-800">
                {searchResults.map((result) => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => handleSelectSearchResult(result)}
                    className="w-full flex items-center gap-3 p-2 text-left hover:bg-zinc-800 transition-colors"
                  >
                    {result.coverImageUrl ? (
                      <img
                        src={result.coverImageUrl}
                        alt={result.title}
                        className="w-8 h-12 object-cover rounded shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-12 bg-zinc-800 rounded shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="font-medium truncate">{result.title}</div>
                      {result.releaseDate && (
                        <div className="text-xs text-zinc-400">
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
                  className="flex items-center gap-2 p-2 rounded bg-zinc-950 border border-zinc-700 cursor-pointer hover:border-amber-400 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={platforms.includes(option.value)}
                    onChange={() => togglePlatform(option.value)}
                    className="w-4 h-4 rounded bg-zinc-900 border-zinc-700"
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
                  className="flex items-center justify-center gap-2 p-2 rounded bg-zinc-950 border border-zinc-700 cursor-pointer hover:border-amber-400 transition-colors"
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
                className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400"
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
                className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400"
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
              className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400 resize-none"
            />
          </label>

          {initialData && (
            <label className="flex flex-col text-sm font-medium">
              Cover Image URL:
              <input
                type="text"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400"
              />
            </label>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors shadow-lg disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function GameFormModal(props: GameFormModalProps) {
  if (!props.isOpen) return null;
  return (
    <GameFormModalContent
      key={props.initialData?.id ?? 'new'}
      onClose={props.onClose}
      initialData={props.initialData}
      onSaveSuccess={props.onSaveSuccess}
    />
  );
}

export default GameFormModal;
