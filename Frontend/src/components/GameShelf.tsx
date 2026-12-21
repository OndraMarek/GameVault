import { useEffect, useMemo, useState } from 'react';
import type { GameDetail } from '../types';
import GameSpine from './GameSpine';
import GameInspectModal, { type OriginRect } from './GameInspectModal';
import LibraryToolbar from './LibraryToolbar';
import {
  DEFAULT_PLATFORM_ORDER,
  type LibraryFilters,
} from '../lib/libraryConstants';

const TARGET_SPINE_WIDTH = 34;
const SPINE_GAP = 3;
const PLATFORM_ORDER_STORAGE_KEY = 'gamevault_platform_order';

function loadPlatformOrder(): string[] {
  try {
    const raw = localStorage.getItem(PLATFORM_ORDER_STORAGE_KEY);
    if (!raw) return [...DEFAULT_PLATFORM_ORDER];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_PLATFORM_ORDER];

    const valid = parsed.filter(
      (item): item is string =>
        typeof item === 'string' &&
        (DEFAULT_PLATFORM_ORDER as readonly string[]).includes(item),
    );
    const missing = DEFAULT_PLATFORM_ORDER.filter((p) => !valid.includes(p));
    return [...valid, ...missing];
  } catch (error) {
    console.warn('Failed to load platform order from localStorage:', error);
    return [...DEFAULT_PLATFORM_ORDER];
  }
}

interface GameShelfProps {
  games: GameDetail[];
  isLoading: boolean;
  filters: LibraryFilters;
  onFilterChange: (next: Partial<LibraryFilters>) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  readOnly: boolean;
  emptyMessage: string;
  searchPlaceholder?: string;
  onEditRequest?: (game: GameDetail) => void;
  onGameDeleted?: (gameId: string) => void;
}

function GameShelf({
  games,
  isLoading,
  filters,
  onFilterChange,
  onResetFilters,
  hasActiveFilters,
  readOnly,
  emptyMessage,
  searchPlaceholder,
  onEditRequest,
  onGameDeleted,
}: GameShelfProps) {
  const [platformOrder, setPlatformOrder] = useState<string[]>(loadPlatformOrder);
  const [selectedGame, setSelectedGame] = useState<GameDetail | null>(null);
  const [originRect, setOriginRect] = useState<OriginRect | null>(null);
  const [gridEl, setGridEl] = useState<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState({
    perRow: 22,
    spineWidth: TARGET_SPINE_WIDTH,
  });

  useEffect(() => {
    if (!gridEl) return;
    const measure = () => {
      const padding = window.innerWidth >= 640 ? 32 : 24;
      const inner = gridEl.clientWidth - 2 - padding;
      const perRow = Math.max(
        1,
        Math.floor((inner + SPINE_GAP) / (TARGET_SPINE_WIDTH + SPINE_GAP)),
      );
      const spineWidth =
        Math.floor(((inner - SPINE_GAP * (perRow - 1)) / perRow) * 100) / 100;
      setLayout((prev) =>
        prev.perRow === perRow && prev.spineWidth === spineWidth
          ? prev
          : { perRow, spineWidth },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(gridEl);
    return () => observer.disconnect();
  }, [gridEl]);

  const sortedGames = useMemo(() => {
    if (filters.sortBy !== 'Platform') return games;

    const rankMap = new Map<string, number>(
      platformOrder.map((platform, idx) => [platform, idx]),
    );
    const fallbackRank = platformOrder.length;

    const getSortedRanks = (game: GameDetail): number[] => {
      if (!game.platformNames || game.platformNames.length === 0) {
        return [fallbackRank];
      }
      const uniqueRanks = new Set(
        game.platformNames.map((p) => rankMap.get(p) ?? fallbackRank),
      );
      return [...uniqueRanks].sort((a, b) => a - b);
    };

    return [...games].sort((a, b) => {
      const ranksA = getSortedRanks(a);
      const ranksB = getSortedRanks(b);

      const primaryDiff = ranksA[0] - ranksB[0];
      if (primaryDiff !== 0) return primaryDiff;

      const multiDiff = (ranksA.length > 1 ? 1 : 0) - (ranksB.length > 1 ? 1 : 0);
      if (multiDiff !== 0) return multiDiff;

      const minLen = Math.min(ranksA.length, ranksB.length);
      for (let i = 1; i < minLen; i++) {
        const secondaryDiff = ranksA[i] - ranksB[i];
        if (secondaryDiff !== 0) return secondaryDiff;
      }

      if (ranksA.length !== ranksB.length) {
        return ranksA.length - ranksB.length;
      }

      return a.title.localeCompare(b.title);
    });
  }, [games, filters.sortBy, platformOrder]);

  const cubbies = useMemo(() => {
    const chunks: GameDetail[][] = [];
    for (let i = 0; i < sortedGames.length; i += layout.perRow) {
      chunks.push(sortedGames.slice(i, i + layout.perRow));
    }
    return chunks;
  }, [sortedGames, layout.perRow]);

  const handlePlatformOrderChange = (nextOrder: string[]) => {
    setPlatformOrder(nextOrder);
    try {
      localStorage.setItem(
        PLATFORM_ORDER_STORAGE_KEY,
        JSON.stringify(nextOrder),
      );
    } catch (error) {
      console.warn('Failed to save platform order to localStorage:', error);
    }
  };

  return (
    <>
      <LibraryToolbar
        filters={filters}
        platformOrder={platformOrder}
        resultCount={sortedGames.length}
        isLoading={isLoading}
        searchPlaceholder={searchPlaceholder}
        onChange={onFilterChange}
        onPlatformOrderChange={handlePlatformOrderChange}
        onReset={onResetFilters}
      />

      {isLoading && games.length === 0 ? (
        <p className="text-zinc-400 mt-12">Loading games from the shelf...</p>
      ) : games.length === 0 ? (
        <div className="text-zinc-300 mt-12 flex flex-col items-center gap-3 px-4">
          <p className="text-lg">
            {hasActiveFilters
              ? 'No games match your current search or filters.'
              : emptyMessage}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 mt-4">
          <div className="bg-neutral-900 p-3 sm:p-4 rounded-xl border-2 border-neutral-800 shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div
              ref={setGridEl}
              style={{ ['--spine-w' as string]: `${layout.spineWidth}px` }}
              className="grid grid-cols-1 gap-3 sm:gap-4 bg-neutral-900"
            >
              {cubbies.map((cubbyGames, cubbyIndex) => (
                <div
                  key={cubbyIndex}
                  data-cubby
                  className="relative hover:z-20 focus-within:z-20 bg-[#070709] rounded-sm pt-5 pb-0 px-3 sm:px-4 shadow-[inset_0_16px_30px_rgba(0,0,0,0.95)] border-t border-x border-black/80 border-b-[10px] border-b-neutral-800"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent pointer-events-none"
                  />

                  <div className="relative z-10 flex items-end gap-[3px] min-h-[254px] sm:min-h-[284px]">
                    {cubbyGames.map((game) => (
                      <GameSpine
                        key={game.id}
                        game={game}
                        onSelect={(g, rect) => {
                          setOriginRect(rect);
                          setSelectedGame(g);
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <GameInspectModal
        game={selectedGame}
        originRect={originRect}
        readOnly={readOnly}
        onClose={() => setSelectedGame(null)}
        onEditRequest={onEditRequest}
        onGameDeleted={onGameDeleted}
      />
    </>
  );
}

export default GameShelf;
