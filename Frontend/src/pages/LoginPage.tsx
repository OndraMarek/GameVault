import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const { user, isInitializing, login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isInitializing && user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(identifier, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Sign in to open your personal game shelf.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-red-200 text-sm">
                {error}
              </div>
            )}

            <label className="flex flex-col text-sm font-medium">
              Username or Email
              <input
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you or you@example.com"
                className="mt-1.5 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
            </label>

            <label className="flex flex-col text-sm font-medium">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg transition-colors shadow-lg disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Signing in...' : 'Log in'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-zinc-400">
            <span>
              New here?{' '}
              <Link
                to="/register"
                className="text-amber-400 hover:text-amber-300 font-medium underline underline-offset-2"
              >
                Create an account
              </Link>
            </span>
            <Link
              to="/explore"
              className="text-zinc-300 hover:text-white underline underline-offset-2"
            >
              Browse public vaults
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
