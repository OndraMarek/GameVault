import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-zinc-800 text-white'
        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
    }`;

  return (
    <nav className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link
          to={user ? '/' : '/explore'}
          className="flex items-center gap-2 text-white font-extrabold tracking-tight text-lg hover:text-amber-400 transition-colors"
        >
          <span className="inline-block w-2.5 h-5 rounded-[2px] bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
          <span>GameVault</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/explore"
            className={navLinkClass(location.pathname === '/explore')}
          >
            Explore
          </Link>

          {user ? (
            <>
              <Link to="/" className={navLinkClass(location.pathname === '/')}>
                My Vault
              </Link>

              <Link
                to={`/u/${encodeURIComponent(user.username)}`}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition-colors"
                title={`View public profile (@${user.username})`}
              >
                {user.avatarUrl && !avatarFailed ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName}
                    onError={() => setAvatarFailed(true)}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-zinc-950 text-[11px] font-bold flex items-center justify-center">
                    {getInitials(user.displayName || user.username)}
                  </span>
                )}
                <span className="text-xs font-medium text-zinc-200 hidden sm:inline">
                  @{user.username}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={navLinkClass(location.pathname === '/login')}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors shadow-sm"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
