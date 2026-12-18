import { useState, useEffect } from 'react';
import { Navigate } from 'react-router';
import Navbar from '../components/Navbar';
import ProfileHeader from '../components/ProfileHeader';
import GameShelf from '../components/GameShelf';
import GameFormModal from '../components/GameFormModal';
import SteamSyncModal from '../components/SteamSyncModal';
import EditProfileModal from '../components/EditProfileModal';
import {
  DEFAULT_FILTERS,
  type LibraryFilters,
} from '../lib/libraryConstants';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { GameDetail } from '../types';

function Home() {
  const {
    user,
    isInitializing,
    refreshUser,
    setUser,
  } = useAuth();

  const [myGames, setMyGames] = useState<GameDetail[]>([]);
  const [filters, setFilters] = useState<LibraryFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameDetail | null>(null);
  const [isSteamModalOpen, setIsSteamModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    (async () => {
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

        const response = await apiFetch(`/api/mygames?${params.toString()}`);

        if (response.ok && active) {
          const data: GameDetail[] = await response.json();
          setMyGames(data);
        }
      } catch (error) {
        console.error('Failed to connect to backend:', error);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [
    user,
    debouncedSearch,
    filters.platforms,
    filters.status,
    filters.ownership,
    filters.sortBy,
    reloadTick,
  ]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-zinc-400">
          Loading your vault...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleFilterChange = (next: Partial<LibraryFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  };

  const handleGameDelete = (gameId: string) => {
    setMyGames((prevGames) => prevGames.filter((game) => game.id !== gameId));
    refreshUser();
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
      <Navbar />

      <ProfileHeader
        profile={user}
        isOwner={true}
        onAddGame={handleOpenAddModal}
        onSyncSteam={() => setIsSteamModalOpen(true)}
        onEditProfile={() => setIsEditProfileOpen(true)}
      />

      <GameShelf
        games={myGames}
        isLoading={isLoading}
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
        readOnly={false}
        emptyMessage="Your shelf is empty. Add a game or sync with Steam to fill it!"
        onEditRequest={handleOpenEditModal}
        onGameDeleted={handleGameDelete}
      />

      <GameFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingGame}
        onSaveSuccess={() => {
          setReloadTick((t) => t + 1);
          refreshUser();
        }}
      />

      <SteamSyncModal
        isOpen={isSteamModalOpen}
        onClose={() => setIsSteamModalOpen(false)}
        onSaveSuccess={() => {
          setReloadTick((t) => t + 1);
          refreshUser();
        }}
      />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        user={user}
        onClose={() => setIsEditProfileOpen(false)}
        onSaved={(updated) => setUser(updated)}
      />
    </div>
  );
}

export default Home;
