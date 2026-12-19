import { AlbumSummary } from './album.model';

export interface AuthResponse {
  token: string;
  type: string;
  userId: string;
  username: string;
  email: string;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
}

export interface ExtendedUserProfile {
  id: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  favoriteAlbumIds: string[];
  favoriteAlbums: AlbumSummary[];
  createdAt: string;
}

export interface UpdateUserProfileRequest {
  bio?: string | null;
  avatarUrl?: string | null;
  favoriteAlbumIds?: string[];
}

