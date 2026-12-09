import { useEffect, useState } from 'react';
import type { GameDetail } from '../pages/Home';

interface GameInspectModalProps {
  game: GameDetail | null;
  onClose: () => void;
  onEditRequest: (game: GameDetail) => void;
  onGameDeleted: (id: string) => void;
}

const FALLBACK_COVER =
  'https://media.rawg.io/media/games/b4e/b4e4c73d5aa4ec66bbf75375c4847a2b.jpg';

const STATUS_BADGE: Record<string, string> = {
  Completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Played: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Backlog: 'bg-zinc-700/50 text-zinc-300 border-zinc-600',
};

function GameInspectModal({
  game,
  onClose,
  onEditRequest,
  onGameDeleted,
}: GameInspectModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!game) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [game, onClose]);

  if (!game) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(
        `https://localhost:7154/api/mygames/${game.id}`,
        { method: 'DELETE' },
      );

      if (response.ok) {
        onGameDeleted(game.id);
        onClose();
      }
    } catch (error) {
      console.error('Failed to connect to backend:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const statusClass =
    STATUS_BADGE[game.completionStatus] ?? STATUS_BADGE.Backlog;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-zinc-900 border border-zinc-700/80 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden text-left text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center text-lg transition-colors"
        >
          &times;
        </button>

        <div className="flex flex-col sm:flex-row">
          {/* Front cover art */}
          <div className="sm:w-52 shrink-0 bg-zinc-950 p-4 flex items-center justify-center border-b sm:border-b-0 sm:border-r border-zinc-800">
            <div className="relative w-40 sm:w-full aspect-[2/3] rounded-md overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.85)] border border-white/15">
              <img
                src={game.coverImageUrl || FALLBACK_COVER}
                alt={game.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/10 pointer-events-none"
              />
            </div>
          </div>

          {/* Case details */}
          <div className="flex-1 p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-bold text-white pr-8 leading-snug">
                {game.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusClass}`}
                >
                  {game.completionStatus}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                  {game.ownershipType}
                </span>
                {game.rating != null && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    ★ {game.rating}/10
                  </span>
                )}
              </div>

              <div className="text-sm text-zinc-300">
                <span className="text-zinc-500 text-xs uppercase tracking-wider block mb-1">
                  Platforms
                </span>
                {game.platformNames.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {game.platformNames.map((platform) => (
                      <span
                        key={platform}
                        className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-xs text-zinc-200"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-zinc-500 text-xs">None specified</span>
                )}
              </div>

              {game.notes && (
                <div className="text-sm">
                  <span className="text-zinc-500 text-xs uppercase tracking-wider block mb-1">
                    Notes
                  </span>
                  <p className="text-zinc-300 text-xs leading-relaxed bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                    {game.notes}
                  </p>
                </div>
              )}

              <div className="text-xs text-zinc-500">
                Added {new Date(game.addedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditRequest(game);
                }}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600/90 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GameInspectModal;
