import PlatformOrderPopover from './PlatformOrderPopover';

export interface LibraryFilters {
  search: string;
  platforms: string[];
  status: string;
  ownership: string;
  sortBy: string;
}

export const DEFAULT_FILTERS: LibraryFilters = {
  search: '',
  platforms: [],
  status: 'All',
  ownership: 'All',
  sortBy: 'TitleASC',
};

const PLATFORM_OPTIONS = [
  {
    value: 'All',
    label: 'All Platforms',
    activeClass: 'bg-amber-500 text-zinc-950 border-amber-500',
  },
  {
    value: 'Steam',
    label: 'Steam',
    activeClass: 'bg-[#66c0f4] text-zinc-950 border-[#66c0f4]',
  },
  {
    value: 'EpicGames',
    label: 'Epic Games',
    activeClass: 'bg-[#0b0b0b] text-white border-white/70',
  },
  {
    value: 'PlayStation',
    label: 'PlayStation',
    activeClass: 'bg-[#2347d6] text-white border-[#2347d6]',
  },
  {
    value: 'Xbox',
    label: 'Xbox',
    activeClass: 'bg-[#3fae29] text-zinc-950 border-[#3fae29]',
  },
  {
    value: 'GOG',
    label: 'GOG',
    activeClass: 'bg-[#a855f7] text-white border-[#a855f7]',
  },
  {
    value: 'Nintendo',
    label: 'Nintendo',
    activeClass: 'bg-[#e60012] text-white border-[#e60012]',
  },
  {
    value: 'UbisoftConnect',
    label: 'Ubisoft Connect',
    activeClass: 'bg-[#14c8b4] text-zinc-950 border-[#14c8b4]',
  },
  {
    value: 'BattleNet',
    label: 'Battle.net',
    activeClass: 'bg-[#0a84ff] text-white border-[#0a84ff]',
  },
  {
    value: 'Other',
    label: 'Other',
    activeClass: 'bg-zinc-500 text-white border-zinc-500',
  },
] as const;

const STATUS_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Backlog', label: 'Backlog' },
  { value: 'Played', label: 'Played' },
  { value: 'Completed', label: 'Completed' },
] as const;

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
  { value: 'Platform', label: 'Platform' },
] as const;

interface LibraryToolbarProps {
  filters: LibraryFilters;
  platformOrder: string[];
  resultCount: number;
  isLoading: boolean;
  onChange: (next: Partial<LibraryFilters>) => void;
  onPlatformOrderChange: (nextOrder: string[]) => void;
  onReset: () => void;
}

function LibraryToolbar({
  filters,
  platformOrder,
  resultCount,
  isLoading,
  onChange,
  onPlatformOrderChange,
  onReset,
}: LibraryToolbarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.platforms.length > 0 ||
    filters.status !== 'All' ||
    filters.ownership !== 'All';

  const handlePlatformToggle = (value: string) => {
    if (value === 'All') {
      onChange({ platforms: [] });
      return;
    }

    const isSelected = filters.platforms.includes(value);
    const nextPlatforms = isSelected
      ? filters.platforms.filter((p) => p !== value)
      : [...filters.platforms, value];

    onChange({ platforms: nextPlatforms });
  };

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
              value={filters.status}
              onChange={(e) => onChange({ status: e.target.value })}
              aria-label="Filter by status"
              className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
            >
              {STATUS_OPTIONS.map((opt) => (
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

            <div className="flex items-stretch gap-1.5">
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

              <PlatformOrderPopover
                platformOrder={platformOrder}
                isActiveSort={filters.sortBy === 'Platform'}
                onChange={onPlatformOrderChange}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800">
          <div className="flex flex-wrap items-center gap-2">
            {PLATFORM_OPTIONS.map((opt) => {
              const isActive =
                opt.value === 'All'
                  ? filters.platforms.length === 0
                  : filters.platforms.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handlePlatformToggle(opt.value)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    isActive
                      ? `${opt.activeClass} font-semibold`
                      : 'bg-zinc-800/80 text-zinc-300 border-zinc-600/80 hover:bg-zinc-700/80 hover:border-amber-400'
                  }`}
                >
                  {opt.label}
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
