import { useState } from 'react';
import type { CollectionStats } from '../types';

interface ProfileHeaderData {
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  isProfilePublic: boolean;
  createdAt: string;
  stats: CollectionStats;
}

interface ProfileHeaderProps {
  profile: ProfileHeaderData;
  isOwner: boolean;
  onAddGame?: () => void;
  onSyncSteam?: () => void;
  onEditProfile?: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function formatMemberSince(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

function ProfileHeader({
  profile,
  isOwner,
  onAddGame,
  onSyncSteam,
  onEditProfile,
}: ProfileHeaderProps) {
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const showAvatar =
    Boolean(profile.avatarUrl) && failedAvatarUrl !== profile.avatarUrl;

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/u/${encodeURIComponent(profile.username)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.warn('Failed to copy profile link to clipboard:', error);
      window.prompt('Copy this profile link:', shareUrl);
    }
  };

  const memberSince = formatMemberSince(profile.createdAt);

  return (
    <header className="max-w-7xl mx-auto px-4 pt-6">
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 sm:p-6 text-left shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            {showAvatar ? (
              <img
                src={profile.avatarUrl!}
                alt={profile.displayName}
                onError={() => setFailedAvatarUrl(profile.avatarUrl ?? null)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-zinc-700 shrink-0 shadow-md"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-zinc-950 text-xl sm:text-2xl font-extrabold flex items-center justify-center shrink-0 border-2 border-amber-400/50 shadow-md select-none">
                {getInitials(profile.displayName || profile.username)}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white truncate">
                  {profile.displayName}
                </h1>
                {isOwner ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                      profile.isProfilePublic
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                    }`}
                  >
                    {profile.isProfilePublic ? 'Public' : 'Private'}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Public Collection
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-zinc-400 mt-0.5">
                <span className="text-zinc-300 font-medium">
                  @{profile.username}
                </span>
                {memberSince && <span>Member since {memberSince}</span>}
              </div>

              {profile.bio && (
                <p className="text-sm text-zinc-300 mt-2 max-w-2xl leading-relaxed">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isOwner && onAddGame && (
              <button
                type="button"
                onClick={onAddGame}
                className="text-white px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-semibold transition-colors shadow-md cursor-pointer"
              >
                + Add Game
              </button>
            )}
            {isOwner && onSyncSteam && (
              <button
                type="button"
                onClick={onSyncSteam}
                className="text-zinc-100 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-sm font-medium transition-colors shadow-md cursor-pointer"
              >
                Sync Steam
              </button>
            )}
            {isOwner && onEditProfile && (
              <button
                type="button"
                onClick={onEditProfile}
                className="text-zinc-100 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-sm font-medium transition-colors cursor-pointer"
              >
                Edit Profile
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyShareLink}
              disabled={isOwner && !profile.isProfilePublic}
              title={
                isOwner && !profile.isProfilePublic
                  ? 'Make your profile public in Edit Profile to share it with others'
                  : `Copy link to /u/${profile.username}`
              }
              className="text-zinc-200 px-3.5 py-2 bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {copied ? 'Copied!' : isOwner ? 'Share Link' : 'Copy Link'}
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-zinc-800/90 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bold text-white tabular-nums">
                {profile.stats.totalGames}
              </span>
              <span className="text-zinc-400">
                {profile.stats.totalGames === 1 ? 'Game' : 'Games'}
              </span>
            </div>
            <span className="text-zinc-700">&bull;</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold text-emerald-400 tabular-nums">
                {profile.stats.completedGames}
              </span>
              <span className="text-zinc-400">Completed</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold text-amber-400 tabular-nums">
                {profile.stats.playedGames}
              </span>
              <span className="text-zinc-400">Played</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-semibold text-zinc-300 tabular-nums">
                {profile.stats.backlogGames}
              </span>
              <span className="text-zinc-400">Backlog</span>
            </div>
            {profile.stats.averageRating != null && (
              <>
                <span className="text-zinc-700">&bull;</span>
                <div className="flex items-baseline gap-1">
                  <span className="font-semibold text-amber-300 tabular-nums">
                    ★ {profile.stats.averageRating.toFixed(1)}
                  </span>
                  <span className="text-zinc-400">avg</span>
                </div>
              </>
            )}
          </div>

          <p className="text-xs text-zinc-500">
            Hover a spine to pull the game forward, click to open its case
          </p>
        </div>
      </div>
    </header>
  );
}

export default ProfileHeader;
