export interface AlbumSummary {
  spotifyAlbumId: string;
  albumName: string;
  artistName: string;
  coverImageUrl: string;
  releaseDate: string;
  totalTracks: number;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  track_number: number;
  disc_number: number;
  duration_ms: number;
  explicit: boolean;
  preview_url: string | null;
  uri: string;
}

export interface Review {
  id: string;
  username: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface AlbumDetails {
  spotifyAlbumId: string;
  albumName: string;
  coverImageUrl: string;
  artistName: string;
  releaseDate: string;
  totalTracks: number;
  tracks: SpotifyTrack[];
  averageRating: number;
  userReviews: Review[];
}

export interface CreateReviewRequest {
  rating: number;
  comment: string;
}

export interface UpdateReviewRequest {
  rating: number;
  comment: string;
}

export interface ReviewResponse {
  id: string;
  spotifyAlbumId: string;
  username: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserReview {
  id: string;
  spotifyAlbumId: string;
  albumName: string | null;
  artistName: string | null;
  coverUrl: string | null;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

