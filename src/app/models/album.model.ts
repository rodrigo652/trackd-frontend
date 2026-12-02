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

