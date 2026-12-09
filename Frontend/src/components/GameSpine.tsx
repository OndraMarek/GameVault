import type { GameDetail } from '../pages/Home';
import type { OriginRect } from './GameInspectModal';

interface GameSpineProps {
  game: GameDetail;
  onSelect: (game: GameDetail, rect: OriginRect) => void;
}

const PLATFORM_STYLES: Record<string, { bg: string; letter: string }> = {
  PlayStation: { bg: 'bg-[#0070d1]', letter: 'P' },
  Xbox: { bg: 'bg-[#107C10]', letter: 'X' },
  Nintendo: { bg: 'bg-[#E60012]', letter: 'N' },
  Steam: { bg: 'bg-[#2a475e]', letter: 'S' },
  EpicGames: { bg: 'bg-[#4b4b4b]', letter: 'E' },
  GOG: { bg: 'bg-[#7c3aed]', letter: 'G' },
  UbisoftConnect: { bg: 'bg-[#0066cc]', letter: 'U' },
  BattleNet: { bg: 'bg-[#148eff]', letter: 'B' },
  Other: { bg: 'bg-zinc-600', letter: '?' },
};

const STATUS_BAR: Record<string, string> = {
  Completed: 'bg-emerald-400',
  Played: 'bg-amber-400',
  Backlog: 'bg-zinc-500',
};

const MAX_PIPS = 3;

function GameSpine({ game, onSelect }: GameSpineProps) {
  const statusBar = STATUS_BAR[game.completionStatus] ?? 'bg-zinc-500';
  const pips = game.platformNames.slice(0, MAX_PIPS);
  const extra = game.platformNames.length - pips.length;

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const cubby = e.currentTarget
          .closest('[data-cubby]')
          ?.getBoundingClientRect();
        onSelect(game, {
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          boundsLeft: cubby?.left ?? 8,
          boundsRight: cubby?.right ?? window.innerWidth - 8,
        });
      }}
      title={`${game.title} (${game.platformNames.join(', ') || 'No platform'})`}
      className="group relative flex-1 min-w-[22px] max-w-[46px] h-[250px] sm:h-[280px] shrink cursor-pointer text-left focus:outline-none hover:z-30 focus-visible:z-30"
    >
      <div className="absolute inset-0 rounded-[3px] overflow-hidden bg-zinc-900 border-l border-white/20 border-r border-black/90 shadow-[2px_0_6px_rgba(0,0,0,0.75)] transition-all duration-200 group-hover:opacity-0 group-focus-visible:ring-2 group-focus-visible:ring-amber-400 flex flex-col">
        {game.coverImageUrl ? (
          <img
            src={game.coverImageUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover blur-[3px] brightness-[0.38] saturate-150 scale-150 pointer-events-none"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-700 to-zinc-900 pointer-events-none" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/15 via-black/10 to-black/50 pointer-events-none"
        />

        <div className={`relative z-10 h-1 w-full ${statusBar}`} />

        <div className="relative z-10 flex-1 flex items-center justify-center py-2 overflow-hidden">
          <span className="[writing-mode:vertical-rl] max-h-[185px] sm:max-h-[205px] overflow-hidden text-ellipsis whitespace-nowrap text-[12px] sm:text-[13px] font-bold tracking-wide text-white [text-shadow:0_1px_3px_rgba(0,0,0,1),0_0_8px_rgba(0,0,0,0.9)] select-none">
            {game.title}
          </span>
        </div>

        <div className="relative z-10 py-1.5 bg-black/60 border-t border-white/10 flex flex-col items-center gap-[3px]">
          {pips.length === 0 && (
            <span className="w-3.5 h-3.5 rounded-full bg-zinc-700 text-[8px] leading-[14px] text-center font-bold text-white/80">
              ?
            </span>
          )}
          {pips.map((p) => {
            const s = PLATFORM_STYLES[p] ?? PLATFORM_STYLES.Other;
            return (
              <span
                key={p}
                className={`w-3.5 h-3.5 rounded-full ${s.bg} text-[8px] leading-[14px] text-center font-extrabold text-white ring-1 ring-black/50`}
              >
                {s.letter}
              </span>
            );
          })}
          {extra > 0 && (
            <span className="text-[8px] font-bold text-white/70 leading-none">
              +{extra}
            </span>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[3px] bg-black/60 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 h-full aspect-[2/3] -translate-x-1/2 scale-90 opacity-0 origin-bottom transition-all duration-200 ease-out group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100"
      >
        <div className="relative w-full h-full rounded-[3px] overflow-hidden bg-zinc-800 border border-white/20 shadow-[0_22px_34px_rgba(0,0,0,0.95),0_0_0_1px_rgba(0,0,0,0.8)]">
          {game.coverImageUrl ? (
            <img
              src={game.coverImageUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-3 text-center text-sm font-bold text-white bg-gradient-to-b from-zinc-700 to-zinc-900">
              {game.title}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/15" />
          <div className="absolute left-0 inset-y-0 w-[6px] bg-gradient-to-r from-black/50 to-transparent" />
        </div>
      </div>
    </button>
  );
}

export default GameSpine;
