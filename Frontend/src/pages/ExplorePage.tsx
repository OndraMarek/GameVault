import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Navbar from '../components/Navbar';
import { apiFetch } from '../lib/api';
import type { PublicUserSummary } from '../types';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function ExplorePage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [users, setUsers] = useState<PublicUserSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch.trim()) {
          params.set('search', debouncedSearch.trim());
        }
        const query = params.toString();
        const response = await apiFetch(
          query ? `/api/users?${query}` : '/api/users',
        );
        if (response.ok && active) {
          const data: PublicUserSummary[] = await response.json();
          setUsers(data);
        }
      } catch (error) {
        console.error('Failed to load public users:', error);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Explore Public Vaults
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Browse other players&apos; shelves and discover new games.
            </p>
          </div>

          <div className="w-full sm:w-72">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search players by name or @username..."
              aria-label="Search public users"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>
        </div>

        {isLoading ? (
          <p className="text-zinc-400 mt-12 text-center">
            Loading public collections...
          </p>
        ) : users.length === 0 ? (
          <div className="text-center mt-12 text-zinc-400">
            <p className="text-base">
              {debouncedSearch.trim()
                ? 'No public collections match your search.'
                : 'No public collections available yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {users.map((u) => (
              <Link
                key={u.username}
                to={`/u/${encodeURIComponent(u.username)}`}
                className="group bg-zinc-900/90 border border-zinc-800 hover:border-amber-500/60 rounded-xl p-5 transition-all shadow-lg flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  {u.avatarUrl ? (
                    <img
                      src={u.avatarUrl}
                      alt={u.displayName}
                      className="w-12 h-12 rounded-full object-cover border border-zinc-700 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-zinc-950 font-extrabold flex items-center justify-center shrink-0">
                      {getInitials(u.displayName || u.username)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors truncate">
                      {u.displayName}
                    </h2>
                    <p className="text-xs text-zinc-400 truncate">
                      @{u.username}
                    </p>
                    {u.bio && (
                      <p className="text-xs text-zinc-300 mt-2 line-clamp-2 leading-relaxed">
                        {u.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800/90 flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-zinc-950 border border-zinc-800 text-zinc-200 font-medium tabular-nums">
                    {u.gameCount} {u.gameCount === 1 ? 'game' : 'games'}
                  </span>
                  <span className="text-amber-400 font-medium group-hover:translate-x-0.5 transition-transform">
                    View shelf &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default ExplorePage;
