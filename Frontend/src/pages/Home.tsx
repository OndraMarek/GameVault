import { useState, useEffect } from 'react';
import GameCard from '../components/GameCard';
import GameFormModal from '../components/GameFormModal';
import SteamSyncModal from '../components/SteamSyncModal';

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
  const [filterPlatform, setFilterPlatform] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('TitleASC');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameDetail | null>(null);
  const [isSteamModalOpen, setIsSteamModalOpen] = useState(false);

  const availablePlatforms = [
    'Steam',
    'EpicGames',
    'PlayStation',
    'Xbox',
    'GOG',
    'Nintendo',
    'UbisoftConnect',
    'BattleNet',
    'Other',
  ];

  const fetchGames = async () => {
    try {
      const response = await fetch(
        `https://localhost:7154/api/mygames?platform=${filterPlatform}&sortBy=${sortBy}`,
      );

      if (response.ok) {
        const data = await response.json();
        setMyGames(data);
      }
    } catch (error) {
      console.error('Failed to connect to backend:', error);
    }
  };

  useEffect(() => {
    fetchGames();
  }, [filterPlatform, sortBy]);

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

  return (
    <div className="bg-sky-950 text-center">
      <h2 className="text-5xl font-bold text-heading text-white p-7">
        My Game Vault
      </h2>
      <button
        onClick={handleOpenAddModal}
        className="text-white px-4 py-2 bg-green-600 hover:bg-green-500 rounded transition-colors"
      >
        Add Game
      </button>
      <button
        onClick={() => setIsSteamModalOpen(true)}
        className="text-white mx-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded transition-colors"
      >
        Sync To Steam
      </button>

      <div className="flex justify-center gap-4 my-6 text-white">
        <label className="flex items-center gap-2">
          Filter by Platform:
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="bg-sky-900 border border-sky-700 rounded px-2 py-1 focus:outline-none"
          >
            <option value="All">All Platforms</option>
            {availablePlatforms.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2">
          Sort by:
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-sky-900 border border-sky-700 rounded px-2 py-1 focus:outline-none"
          >
            <option value="TitleASC">Alphabetical (A-Z)</option>
            <option value="TitleDESC">Alphabetical (Z-A)</option>
            <option value="RecentlyAdded">Recently Added</option>
          </select>
        </label>
      </div>

      {myGames.length === 0 ? (
        <p>Loading games from the server...</p>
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
