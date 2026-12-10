import { useEffect, useRef, useState } from 'react';

export const DEFAULT_PLATFORM_ORDER = [
  'Steam',
  'EpicGames',
  'PlayStation',
  'Xbox',
  'GOG',
  'Nintendo',
  'UbisoftConnect',
  'BattleNet',
  'Other',
] as const;

const PLATFORM_META: Record<string, { label: string; dotClass: string }> = {
  Steam: { label: 'Steam', dotClass: 'bg-[#66c0f4]' },
  EpicGames: {
    label: 'Epic Games',
    dotClass: 'bg-[#0b0b0b] ring-1 ring-white/50',
  },
  PlayStation: { label: 'PlayStation', dotClass: 'bg-[#2347d6]' },
  Xbox: { label: 'Xbox', dotClass: 'bg-[#3fae29]' },
  GOG: { label: 'GOG', dotClass: 'bg-[#a855f7]' },
  Nintendo: { label: 'Nintendo', dotClass: 'bg-[#e60012]' },
  UbisoftConnect: { label: 'Ubisoft Connect', dotClass: 'bg-[#14c8b4]' },
  BattleNet: { label: 'Battle.net', dotClass: 'bg-[#0a84ff]' },
  Other: { label: 'Other', dotClass: 'bg-zinc-500' },
};

interface PlatformOrderPopoverProps {
  platformOrder: string[];
  isActiveSort: boolean;
  onChange: (nextOrder: string[]) => void;
}

function PlatformOrderPopover({
  platformOrder,
  isActiveSort,
  onChange,
}: PlatformOrderPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draggedPlatform, setDraggedPlatform] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const isDefaultOrder =
    platformOrder.length === DEFAULT_PLATFORM_ORDER.length &&
    platformOrder.every((p, idx) => p === DEFAULT_PLATFORM_ORDER[idx]);

  const handleDragEnter = (targetPlatform: string) => {
    if (!draggedPlatform || draggedPlatform === targetPlatform) return;

    const fromIndex = platformOrder.indexOf(draggedPlatform);
    const toIndex = platformOrder.indexOf(targetPlatform);
    if (fromIndex === -1 || toIndex === -1) return;

    const next = [...platformOrder];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onChange(next);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Customize platform sort order"
        title="Customize platform sort order"
        className={`h-full flex items-center gap-1.5 bg-zinc-950 border rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer ${
          isOpen || isActiveSort
            ? 'border-amber-500/70 text-amber-400 hover:border-amber-400'
            : 'border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-500'
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M2.24 6.8a.75.75 0 0 0 1.06-.04l1.95-2.1v8.59a.75.75 0 0 0 1.5 0V4.66l1.95 2.1a.75.75 0 1 0 1.1-1.02l-3.25-3.5a.75.75 0 0 0-1.1 0L2.2 5.74a.75.75 0 0 0 .04 1.06Zm8 6.4a.75.75 0 0 0-.04 1.06l3.25 3.5a.75.75 0 0 0 1.1 0l3.25-3.5a.75.75 0 1 0-1.1-1.02l-1.95 2.1V6.75a.75.75 0 0 0-1.5 0v8.59l-1.95-2.1a.75.75 0 0 0-1.06-.04Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 z-40 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-3 text-left">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-zinc-100">
              Platform Sort Order
            </span>
            {!isDefaultOrder && (
              <button
                type="button"
                onClick={() => onChange([...DEFAULT_PLATFORM_ORDER])}
                className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <p className="text-[11px] text-zinc-400 mb-2.5">
            Drag to reorder. Multi-platform games follow their highest-ranked
            platform.
          </p>

          <ul className="flex flex-col gap-1">
            {platformOrder.map((platform, index) => {
              const meta = PLATFORM_META[platform] ?? {
                label: platform,
                dotClass: 'bg-zinc-500',
              };
              const isDragging = draggedPlatform === platform;

              return (
                <li
                  key={platform}
                  draggable
                  onDragStart={(e) => {
                    setDraggedPlatform(platform);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', platform);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                  }}
                  onDragEnter={() => handleDragEnter(platform)}
                  onDragEnd={() => setDraggedPlatform(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDraggedPlatform(null);
                  }}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs select-none cursor-grab active:cursor-grabbing transition-colors ${
                    isDragging
                      ? 'bg-zinc-800 border-amber-500/80 opacity-60'
                      : 'bg-zinc-950/80 border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="text-zinc-500 text-xs leading-none"
                      aria-hidden="true"
                    >
                      ⋮⋮
                    </span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dotClass}`}
                    />
                    <span className="text-zinc-200 font-medium">
                      {meta.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-500 tabular-nums">
                    {index + 1}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default PlatformOrderPopover;
