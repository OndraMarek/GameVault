import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

function RegisterPage() {
  const { user, isInitializing, register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isInitializing && user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        displayName: displayName.trim() || undefined,
      });
      navigate('/');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create account.',
      );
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
            Create your vault
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Your profile doubles as your personal game shelf.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-red-200 text-sm">
                {error}
              </div>
            )}

            <label className="flex flex-col text-sm font-medium">
              Username
              <input
                type="text"
                required
                minLength={3}
                maxLength={24}
                pattern="[a-zA-Z0-9_-]+"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="gamer_handle"
                className="mt-1.5 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
              <span className="mt-1 text-xs text-zinc-500">
                3–24 characters using letters, numbers, underscores, or hyphens.
              </span>
            </label>

            <label className="flex flex-col text-sm font-medium">
              Display Name (optional)
              <input
                type="text"
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Shown on your profile header"
                className="mt-1.5 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
            </label>

            <label className="flex flex-col text-sm font-medium">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
            </label>

            <label className="flex flex-col text-sm font-medium">
              Password
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="mt-1.5 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
            </label>

            <label className="flex flex-col text-sm font-medium">
              Confirm Password
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-400"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors shadow-lg disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-zinc-400">
            <span>
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-amber-400 hover:text-amber-300 font-medium underline underline-offset-2"
              >
                Log in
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

export default RegisterPage;
