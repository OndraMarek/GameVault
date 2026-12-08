import { useState, useEffect, useCallback } from 'react';
import GameCard from '../components/GameCard';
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

function Home() {
  const [myGames, setMyGames] = useState<GameDetail[]>([]);
  const [filters, setFilters] = useState<LibraryFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameDetail | null>(null);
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
      if (filters.platform !== 'All') params.set('platform', filters.platform);
      if (filters.status !== 'All') params.set('status', filters.status);
      if (filters.ownership !== 'All') params.set('ownership', filters.ownership);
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
    filters.platform,
    filters.status,
    filters.ownership,
    filters.sortBy,
  ]);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  const handleFilterChange = (next: Partial<LibraryFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  };

  const handleCoverUpdated = (gameId: string, newCoverUrl: string) => {
    setMyGames((prevGames) =>
      prevGames.map((game) =>
        game.id === gameId ? { ...game, coverImageUrl: newCoverUrl } : game,
      ),
    );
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
    filters.platform !== 'All' ||
    filters.status !== 'All' ||
    filters.ownership !== 'All';

  return (
    <div className="min-h-screen bg-sky-950 text-center pb-12">
      <h2 className="text-5xl font-bold text-heading text-white p-7">
        My Game Vault
      </h2>
      <div>
        <button
          onClick={handleOpenAddModal}
          className="text-white px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg font-medium transition-colors"
        >
          Add Game
        </button>
        <button
          onClick={() => setIsSteamModalOpen(true)}
          className="text-white mx-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors"
        >
          Sync To Steam
        </button>
      </div>

      <LibraryToolbar
        filters={filters}
        resultCount={myGames.length}
        isLoading={isLoading}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {isLoading && myGames.length === 0 ? (
        <p className="text-sky-300 mt-12">Loading games from the server...</p>
      ) : myGames.length === 0 ? (
        <div className="text-sky-200 mt-12 flex flex-col items-center gap-3">
          <p className="text-lg">
            {hasActiveFilters
              ? 'No games match your current search or filters.'
              : 'Your library is empty. Add a game or sync with Steam to get started!'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-x-8 gap-y-4 p-4">
          {myGames.map((game: GameDetail) => (
            <GameCard
              key={game.id}
              game={game}
              onCoverUpdated={handleCoverUpdated}
              onGameDeleted={handleGameDelete}
              onEditRequest={handleOpenEditModal}
            />
          ))}
        </div>
      )}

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
