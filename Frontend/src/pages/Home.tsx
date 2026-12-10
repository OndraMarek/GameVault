import { useState, useEffect, useCallback, useMemo } from 'react';
import GameSpine from '../components/GameSpine';
import GameInspectModal, {
  type OriginRect,
} from '../components/GameInspectModal';
import GameFormModal from '../components/GameFormModal';
import SteamSyncModal from '../components/SteamSyncModal';
import LibraryToolbar, {
  DEFAULT_FILTERS,
  type LibraryFilters,
} from '../components/LibraryToolbar';

export interface GameDetail {
  id: string;
  igdbId?: number | null;
  title: string;
  platformNames: string[];
  ownershipType: string;
  completionStatus: string;
  rating?: number | null;
  notes?: string | null;
  addedAt: string;
  coverImageUrl?: string;
}

const TARGET_SPINE_WIDTH = 34;
const SPINE_GAP = 3;

function Home() {
  const [myGames, setMyGames] = useState<GameDetail[]>([]);
  const [filters, setFilters] = useState<LibraryFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameDetail | null>(null);
  const [selectedGame, setSelectedGame] = useState<GameDetail | null>(null);
  const [originRect, setOriginRect] = useState<OriginRect | null>(null);
  const [isSteamModalOpen, setIsSteamModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const fetchGames = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      if (filters.platforms.length > 0)
        params.set('platform', filters.platforms.join(','));
      if (filters.status !== 'All') params.set('status', filters.status);
      if (filters.ownership !== 'All')
        params.set('ownership', filters.ownership);
      params.set('sortBy', filters.sortBy);

      const response = await fetch(
        `https://localhost:7154/api/mygames?${params.toString()}`,
      );

      if (response.ok) {
        const data = await response.json();
        setMyGames(data);
      }
    } catch (error) {
      console.error('Failed to connect to backend:', error);
    } finally {
      setIsLoading(false);
    }
  }, [
    debouncedSearch,
    filters.platforms,
    filters.status,
    filters.ownership,
    filters.sortBy,
  ]);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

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

  const cubbies = useMemo(() => {
    const chunks: GameDetail[][] = [];
    for (let i = 0; i < myGames.length; i += layout.perRow) {
      chunks.push(myGames.slice(i, i + layout.perRow));
    }
    return chunks;
  }, [myGames, layout.perRow]);

  const handleFilterChange = (next: Partial<LibraryFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  };

  const handleGameDelete = (gameId: string) => {
    setMyGames((prevGames) => prevGames.filter((game) => game.id !== gameId));
  };

  const handleOpenAddModal = () => {
    setEditingGame(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (game: GameDetail) => {
    setEditingGame(game);
    setIsModalOpen(true);
  };

  const hasActiveFilters =
    debouncedSearch.trim() !== '' ||
    filters.platforms.length > 0 ||
    filters.status !== 'All' ||
    filters.ownership !== 'All';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 text-center pb-16">
      <header className="pt-8 pb-4 px-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          My Game Vault
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Hover a spine to pull the game forward, click to open its case
        </p>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            onClick={handleOpenAddModal}
            className="text-white px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors shadow-md cursor-pointer"
          >
            + Add Game
          </button>
          <button
            onClick={() => setIsSteamModalOpen(true)}
            className="text-zinc-100 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg font-medium transition-colors shadow-md cursor-pointer"
          >
            Sync Steam
          </button>
        </div>
      </header>

      <LibraryToolbar
        filters={filters}
        resultCount={myGames.length}
        isLoading={isLoading}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {isLoading && myGames.length === 0 ? (
        <p className="text-zinc-400 mt-12">Loading games from the shelf...</p>
      ) : myGames.length === 0 ? (
        <div className="text-zinc-300 mt-12 flex flex-col items-center gap-3 px-4">
          <p className="text-lg">
            {hasActiveFilters
              ? 'No games match your current search or filters.'
              : 'Your shelf is empty. Add a game or sync with Steam to fill it!'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-medium transition-colors"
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
        onClose={() => setSelectedGame(null)}
        onEditRequest={handleOpenEditModal}
        onGameDeleted={handleGameDelete}
      />

      <GameFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingGame}
        onSaveSuccess={() => {
          fetchGames();
        }}
      />

      <SteamSyncModal
        isOpen={isSteamModalOpen}
        onClose={() => setIsSteamModalOpen(false)}
        onSaveSuccess={() => {
          fetchGames();
        }}
      />
    </div>
  );
}

export default Home;
