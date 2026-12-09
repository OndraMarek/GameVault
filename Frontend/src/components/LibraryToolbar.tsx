export interface LibraryFilters {
  search: string;
  platform: string;
  status: string;
  ownership: string;
  sortBy: string;
}

export const DEFAULT_FILTERS: LibraryFilters = {
  search: '',
  platform: 'All',
  status: 'All',
  ownership: 'All',
  sortBy: 'TitleASC',
};

const PLATFORM_OPTIONS = [
  { value: 'All', label: 'All Platforms' },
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

const STATUS_OPTIONS = ['All', 'Backlog', 'Played', 'Completed'] as const;

const OWNERSHIP_OPTIONS = [
  { value: 'All', label: 'All Ownership' },
  { value: 'Digital', label: 'Digital' },
  { value: 'Physical', label: 'Physical' },
  { value: 'Both', label: 'Both' },
] as const;

const SORT_OPTIONS = [
  { value: 'TitleASC', label: 'Title (A–Z)' },
  { value: 'TitleDESC', label: 'Title (Z–A)' },
  { value: 'RecentlyAdded', label: 'Recently Added' },
  { value: 'RatingDESC', label: 'Highest Rated' },
  { value: 'ReleaseDateDESC', label: 'Newest Release' },
] as const;

interface LibraryToolbarProps {
  filters: LibraryFilters;
  resultCount: number;
  isLoading: boolean;
  onChange: (next: Partial<LibraryFilters>) => void;
  onReset: () => void;
}

function LibraryToolbar({
  filters,
  resultCount,
  isLoading,
  onChange,
  onReset,
}: LibraryToolbarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.platform !== 'All' ||
    filters.status !== 'All' ||
    filters.ownership !== 'All';

  return (
    <div className="max-w-7xl mx-auto px-4 my-6">
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col gap-4 text-zinc-100 shadow-lg">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Search your library..."
              aria-label="Search games"
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-3 pr-9 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChange({ search: '' })}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-lg leading-none"
              >
                &times;
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={filters.platform}
              onChange={(e) => onChange({ platform: e.target.value })}
              aria-label="Filter by platform"
              className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
            >
              {PLATFORM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={filters.ownership}
              onChange={(e) => onChange({ ownership: e.target.value })}
              aria-label="Filter by ownership"
              className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
            >
              {OWNERSHIP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={filters.sortBy}
              onChange={(e) => onChange({ sortBy: e.target.value })}
              aria-label="Sort games"
              className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_OPTIONS.map((status) => {
              const isActive = filters.status === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onChange({ status })}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'bg-zinc-950/80 text-zinc-300 border border-zinc-700 hover:border-amber-400'
                  }`}
                >
                  {status === 'All' ? 'All Statuses' : status}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span>
              {isLoading
                ? 'Updating...'
                : `${resultCount} ${resultCount === 1 ? 'game' : 'games'}`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="text-amber-400 hover:text-amber-300 underline underline-offset-2 transition-colors"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LibraryToolbar;
