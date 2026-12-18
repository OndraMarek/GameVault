export interface GameDetail {
  id: string;
  igdbId?: number | null;
  title: string;
  platformNames: string[];
  ownershipType: string;
  completionStatus: string;
  rating?: number | null;
  notes?: string | null;
  addedAt: string;
  coverImageUrl?: string | null;
  description?: string | null;
  releaseDate?: string | null;
  genres?: string[];
  developers?: string[];
}

export interface CollectionStats {
  totalGames: number;
  completedGames: number;
  playedGames: number;
  backlogGames: number;
  averageRating: number | null;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  isProfilePublic: boolean;
  createdAt: string;
  stats: CollectionStats;
}

export interface PublicProfile {
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  isProfilePublic: boolean;
  createdAt: string;
  isOwner: boolean;
  stats: CollectionStats;
}

export interface PublicUserSummary {
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  gameCount: number;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}
