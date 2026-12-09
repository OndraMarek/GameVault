import type { GameDetail } from '../pages/Home';

interface GameSpineProps {
  game: GameDetail;
  onSelect: (game: GameDetail) => void;
}

const PLATFORM_STYLES: Record<string, { bg: string; label: string }> = {
  PlayStation: { bg: 'bg-[#003791]', label: 'PS' },
  Xbox: { bg: 'bg-[#107C10]', label: 'XBX' },
  Nintendo: { bg: 'bg-[#E60012]', label: 'NIN' },
  Steam: { bg: 'bg-[#1b2838]', label: 'STM' },
  EpicGames: { bg: 'bg-[#2b2b2b]', label: 'EPC' },
  GOG: { bg: 'bg-[#6d28d9]', label: 'GOG' },
  UbisoftConnect: { bg: 'bg-[#0066cc]', label: 'UBI' },
  BattleNet: { bg: 'bg-[#0074e0]', label: 'BNET' },
  Other: { bg: 'bg-zinc-700', label: 'ETC' },
};

const STATUS_DOT: Record<string, string> = {
  Completed: 'bg-emerald-400',
  Played: 'bg-amber-400',
  Backlog: 'bg-zinc-500',
};

function GameSpine({ game, onSelect }: GameSpineProps) {
  const primaryPlatform = game.platformNames[0] ?? 'Other';
  const platformStyle =
    PLATFORM_STYLES[primaryPlatform] ?? PLATFORM_STYLES.Other;
  const statusDot = STATUS_DOT[game.completionStatus] ?? 'bg-zinc-500';

  return (
    <button
      type="button"
      onClick={() => onSelect(game)}
      title={`${game.title} (${game.platformNames.join(', ') || 'No platform'})`}
      className="group relative flex flex-col justify-between w-[38px] sm:w-[42px] h-[240px] sm:h-[268px] shrink-0 rounded-[3px] overflow-hidden bg-zinc-900 border-l border-white/15 border-r border-black/90 shadow-[2px_0_6px_rgba(0,0,0,0.75)] transition-all duration-200 ease-out hover:-translate-y-3 hover:scale-[1.06] hover:z-20 hover:shadow-[0_14px_24px_rgba(0,0,0,0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer text-left"
    >
      {/* Blurred/tinted cover art slice so every spine has unique box-art color */}
      {game.coverImageUrl ? (
        <img
          src={game.coverImageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-[5px] brightness-[0.42] saturate-150 scale-125 pointer-events-none"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-800 via-zinc-900 to-black pointer-events-none" />
      )}

      {/* Glossy plastic spine highlight & crease */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-black/55 pointer-events-none"
      />

      {/* Top platform cap */}
      <div
        className={`relative z-10 w-full h-7 flex items-center justify-center border-b border-black/60 shadow-sm ${platformStyle.bg}`}
      >
        <span className="text-[9px] font-extrabold tracking-tighter text-white/95 uppercase">
          {platformStyle.label}
        </span>
      </div>

      {/* Vertical title */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-1 py-2 overflow-hidden">
        <span
          className="[writing-mode:vertical-rl] max-h-[168px] sm:max-h-[192px] truncate text-[11px] sm:text-xs font-bold tracking-wide uppercase text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] select-none"
        >
          {game.title}
        </span>
      </div>

      {/* Bottom spine badge (status + optional rating) */}
      <div className="relative z-10 w-full py-1.5 px-1 bg-black/70 border-t border-white/10 flex flex-col items-center gap-1">
        {game.rating != null && (
          <span className="text-[9px] font-bold text-amber-300 leading-none">
            {game.rating}★
          </span>
        )}
        <span
          className={`w-2 h-2 rounded-full ${statusDot} ring-1 ring-black/60`}
          title={game.completionStatus}
        />
      </div>
    </button>
  );
}

export default GameSpine;
