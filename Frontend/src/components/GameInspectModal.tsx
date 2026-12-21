import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { GameDetail } from '../types';

export interface OriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
  boundsLeft: number;
  boundsRight: number;
}

interface GameInspectModalProps {
  game: GameDetail | null;
  onClose: () => void;
  onEditRequest?: (game: GameDetail) => void;
  onGameDeleted?: (id: string) => void;
  readOnly?: boolean;
  originRect?: OriginRect | null;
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
  readOnly = false,
  originRect,
}: GameInspectModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!game) return;
    const t = setTimeout(() => setOpened(true), 80);
    return () => {
      clearTimeout(t);
      setOpened(false);
    };
  }, [game]);

  useEffect(() => {
    if (!game) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const handleScroll = () => onClose();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [game, onClose]);

  if (!game) return null;

  const handleDelete = async () => {
    if (readOnly) return;
    setIsDeleting(true);
    try {
      const response = await apiFetch(`/api/mygames/${game.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onGameDeleted?.(game.id);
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
  const cover = game.coverImageUrl || FALLBACK_COVER;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const H = originRect?.height ?? 280;
  const w = H / 1.5;
  const iw = w;
  const total = w + iw;
  const cx = originRect ? originRect.left + originRect.width / 2 : vw / 2;
  const top = originRect ? originRect.top : (vh - H) / 2;
  const openRight = false;
  const coverCenter = openRight ? 0.5 * w : 1.5 * w;
  const openLeft = Math.max(8, Math.min(cx - coverCenter, vw - total - 8));
  const closedShift = cx - coverCenter - openLeft;

  return (
    <div className="fixed inset-0 bg-black/55 z-50" onClick={onClose}>
      <div
        className="absolute text-left text-zinc-100 transition-transform duration-700 ease-out"
        style={{
          left: openLeft,
          top,
          width: total,
          height: H,
          perspective: '1600px',
          transform: opened ? 'translateX(0)' : `translateX(${closedShift}px)`,
          filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.9))',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`absolute top-0 h-full overflow-hidden border border-zinc-700 bg-zinc-900 ${openRight ? 'rounded-l-md' : 'rounded-r-md'}`}
          style={{ left: openRight ? 0 : w, width: iw }}
        >
          <div
            className="h-full p-3.5 flex flex-col justify-between gap-2"
            style={{ width: iw }}
          >
            <div className="flex flex-col gap-2 min-h-0 overflow-y-auto pr-1">
              <h2 className="text-base font-bold text-white leading-snug pr-5">
                {game.title}
              </h2>

              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusClass}`}
                >
                  {game.completionStatus}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                  {game.ownershipType}
                </span>
                {game.rating != null && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    ★ {game.rating}/10
                  </span>
                )}
              </div>

              <div>
                <span className="text-zinc-500 text-[10px] uppercase tracking-wider block mb-1">
                  Platforms
                </span>
                {game.platformNames.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {game.platformNames.map((platform) => (
                      <span
                        key={platform}
                        className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-200"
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
                <div>
                  <span className="text-zinc-500 text-[10px] uppercase tracking-wider block mb-1">
                    Notes
                  </span>
                  <p className="text-zinc-300 text-[11px] leading-relaxed bg-zinc-950/70 border border-zinc-800 rounded-lg p-2">
                    {game.notes}
                  </p>
                </div>
              )}

              <div className="text-[11px] text-zinc-500">
                Added {new Date(game.addedAt).toLocaleDateString()}
              </div>
            </div>

            {!readOnly && (
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditRequest?.(game);
                  }}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-3 py-1.5 bg-red-600/90 hover:bg-red-500 text-white text-xs font-medium rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div
          className="absolute top-0 h-full transition-transform duration-[900ms] ease-in-out"
          style={{
            left: openRight ? 0 : w,
            width: w,
            transformOrigin: openRight ? 'right center' : 'left center',
            transformStyle: 'preserve-3d',
            transform: opened
              ? `rotateY(${openRight ? 180 : -180}deg)`
              : 'rotateY(0deg)',
          }}
        >
          <div
            className="absolute inset-0 rounded-[3px] overflow-hidden border border-white/20 bg-zinc-800"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <img
              src={cover}
              alt={game.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/15 pointer-events-none" />
          </div>

          <div
            className={`absolute inset-0 overflow-hidden border border-zinc-700 bg-zinc-950 ${openRight ? 'rounded-r-md' : 'rounded-l-md'}`}
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <img
              src={cover}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tl from-black/25 via-transparent to-white/10 pointer-events-none" />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center text-base transition-colors cursor-pointer border border-zinc-600"
          style={{ opacity: opened ? 1 : 0 }}
        >
          &times;
        </button>
      </div>
    </div>
  );
}

export default GameInspectModal;
