import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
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
import { useAuth } from '../context/useAuth';
import { apiFetch, extractApiError } from '../lib/api';
import type { GameDetail, PublicProfile } from '../types';

function UserVaultContent({ username }: { username: string }) {
  const { user, refreshUser, setUser } = useAuth();

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [profileError, setProfileError] = useState<{
    status: number;
    message: string;
  } | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileReloadTick, setProfileReloadTick] = useState(0);

  const [games, setGames] = useState<GameDetail[]>([]);
  const [isGamesLoading, setIsGamesLoading] = useState(true);
  const [gamesReloadTick, setGamesReloadTick] = useState(0);
  const [filters, setFilters] = useState<LibraryFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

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
    if (!username) return;
    let active = true;

    (async () => {
      setIsProfileLoading(true);
      setProfileError(null);
      try {
        const response = await apiFetch(
          `/api/users/${encodeURIComponent(username)}`,
        );
        if (!active) return;

        if (response.ok) {
          const data: PublicProfile = await response.json();
          setProfile(data);
        } else {
          setProfile(null);
          setProfileError({
            status: response.status,
            message: await extractApiError(
              response,
              'Could not load this collection.',
            ),
          });
        }
      } catch (error) {
        console.error('Failed to load user profile:', error);
        if (!active) return;
        setProfile(null);
        setProfileError({
          status: 500,
          message: 'Could not connect to the backend.',
        });
      } finally {
        if (active) {
          setIsProfileLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [username, user, profileReloadTick]);

  useEffect(() => {
    if (!username || !profile) return;
    let active = true;

    (async () => {
      setIsGamesLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
        if (filters.platforms.length > 0)
          params.set('platform', filters.platforms.join(','));
        if (filters.status !== 'All') params.set('status', filters.status);
        if (filters.ownership !== 'All')
          params.set('ownership', filters.ownership);
        params.set('sortBy', filters.sortBy);

        const response = await apiFetch(
          `/api/users/${encodeURIComponent(username)}/games?${params.toString()}`,
        );

        if (response.ok && active) {
          const data: GameDetail[] = await response.json();
          setGames(data);
        }
      } catch (error) {
        console.error('Failed to load user games:', error);
      } finally {
        if (active) {
          setIsGamesLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [
    username,
    profile,
    debouncedSearch,
    filters.platforms,
    filters.status,
    filters.ownership,
    filters.sortBy,
    gamesReloadTick,
  ]);

  const handleFilterChange = (next: Partial<LibraryFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  };

  const handleGameDelete = (gameId: string) => {
    setGames((prev) => prev.filter((g) => g.id !== gameId));
    setProfileReloadTick((t) => t + 1);
    refreshUser();
  };

  const hasActiveFilters =
    debouncedSearch.trim() !== '' ||
    filters.platforms.length > 0 ||
    filters.status !== 'All' ||
    filters.ownership !== 'All';

  const isOwner = Boolean(profile?.isOwner);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 text-center pb-16">
      <Navbar />

      {isProfileLoading && !profile ? (
        <p className="text-zinc-400 mt-16">Loading collection...</p>
      ) : profileError ? (
        <div className="max-w-md mx-auto mt-16 px-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl">
            <h1 className="text-2xl font-bold text-white">
              {profileError.status === 403
                ? 'Private Collection'
                : 'Vault Not Found'}
            </h1>
            <p className="text-sm text-zinc-400 mt-2">{profileError.message}</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                to="/explore"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-semibold transition-colors"
              >
                Explore Public Vaults
              </Link>
              {user && (
                <Link
                  to="/"
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-sm font-medium transition-colors"
                >
                  My Vault
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : profile ? (
        <>
          <ProfileHeader
            profile={profile}
            isOwner={isOwner}
            onAddGame={
              isOwner
                ? () => {
                    setEditingGame(null);
                    setIsModalOpen(true);
                  }
                : undefined
            }
            onSyncSteam={
              isOwner ? () => setIsSteamModalOpen(true) : undefined
            }
            onEditProfile={
              isOwner ? () => setIsEditProfileOpen(true) : undefined
            }
          />

          <GameShelf
            games={games}
            isLoading={isGamesLoading}
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
            readOnly={!isOwner}
            emptyMessage={
              isOwner
                ? 'Your shelf is empty. Add a game or sync with Steam to fill it!'
                : `@${profile.username} hasn't added any games yet.`
            }
            searchPlaceholder={
              isOwner
                ? 'Search your library...'
                : `Search ${profile.displayName}'s library...`
            }
            onEditRequest={
              isOwner
                ? (game) => {
                    setEditingGame(game);
                    setIsModalOpen(true);
                  }
                : undefined
            }
            onGameDeleted={isOwner ? handleGameDelete : undefined}
          />

          {isOwner && user && (
            <>
              <GameFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={editingGame}
                onSaveSuccess={() => {
                  setGamesReloadTick((t) => t + 1);
                  setProfileReloadTick((t) => t + 1);
                  refreshUser();
                }}
              />

              <SteamSyncModal
                isOpen={isSteamModalOpen}
                onClose={() => setIsSteamModalOpen(false)}
                onSaveSuccess={() => {
                  setGamesReloadTick((t) => t + 1);
                  setProfileReloadTick((t) => t + 1);
                  refreshUser();
                }}
              />

              <EditProfileModal
                isOpen={isEditProfileOpen}
                user={user}
                onClose={() => setIsEditProfileOpen(false)}
                onSaved={(updated) => {
                  setUser(updated);
                  setProfileReloadTick((t) => t + 1);
                }}
              />
            </>
          )}
        </>
      ) : null}
    </div>
  );
}

function UserVaultPage() {
  const { username = '' } = useParams<{ username: string }>();
  return <UserVaultContent key={username} username={username} />;
}

export default UserVaultPage;
