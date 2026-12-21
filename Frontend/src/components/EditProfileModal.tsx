import { useState } from 'react';
import { apiFetch, extractApiError } from '../lib/api';
import type { UserProfile } from '../types';

interface EditProfileModalProps {
  isOpen: boolean;
  user: UserProfile;
  onClose: () => void;
  onSaved: (updated: UserProfile) => void;
}

function EditProfileModalContent({
  user,
  onClose,
  onSaved,
}: Omit<EditProfileModalProps, 'isOpen'>) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? '');
  const [isProfilePublic, setIsProfilePublic] = useState(user.isProfilePublic);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const response = await apiFetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim(),
          bio: bio.trim() ? bio.trim() : null,
          avatarUrl: avatarUrl.trim() ? avatarUrl.trim() : null,
          isProfilePublic,
        }),
      });

      if (!response.ok) {
        setError(
          await extractApiError(response, 'Failed to update profile.'),
        );
        return;
      }

      const updated: UserProfile = await response.json();
      onSaved(updated);
      onClose();
    } catch (error) {
      console.error('Failed to update profile:', error);
      setError('Could not connect to the backend.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700/80 rounded-xl shadow-2xl p-6 w-full max-w-md text-left text-zinc-100 my-auto">
        <h2 className="text-2xl font-bold mb-4 border-b border-zinc-800 pb-2">
          Edit Profile
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-red-200 text-sm">
              {error}
            </div>
          )}

          <label className="flex flex-col text-sm font-medium">
            Display Name:
            <input
              type="text"
              required
              maxLength={40}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400"
            />
          </label>

          <label className="flex flex-col text-sm font-medium">
            <span className="flex items-center justify-between">
              <span>Bio:</span>
              <span className="text-xs text-zinc-500">{bio.length}/280</span>
            </span>
            <textarea
              rows={3}
              maxLength={280}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Favorite genres, platforms, or what you're playing right now..."
              className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400 resize-none"
            />
          </label>

          <label className="flex flex-col text-sm font-medium">
            Avatar Image URL (optional):
            <input
              type="url"
              maxLength={500}
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="mt-1 p-2 rounded bg-zinc-950 border border-zinc-700 focus:outline-none focus:border-amber-400"
            />
          </label>

          {avatarUrl.trim() && (
            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
              <img
                src={avatarUrl.trim()}
                alt="Avatar preview"
                className="w-10 h-10 rounded-full object-cover border border-zinc-700"
              />
              <span className="text-xs text-zinc-400">Avatar preview</span>
            </div>
          )}

          <label className="flex items-start gap-3 p-3 rounded-lg bg-zinc-950 border border-zinc-800 cursor-pointer hover:border-zinc-600 transition-colors">
            <input
              type="checkbox"
              checked={isProfilePublic}
              onChange={(e) => setIsProfilePublic(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded bg-zinc-900 border-zinc-700"
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-zinc-100">
                Public Collection
              </span>
              <span className="text-xs text-zinc-400 mt-0.5">
                Allow other users to view your shelf at /u/{user.username} and
                find it on Explore.
              </span>
            </div>
          </label>

          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors shadow-lg disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditProfileModal(props: EditProfileModalProps) {
  if (!props.isOpen) return null;
  return (
    <EditProfileModalContent
      key={props.user.id}
      user={props.user}
      onClose={props.onClose}
      onSaved={props.onSaved}
    />
  );
}

export default EditProfileModal;
