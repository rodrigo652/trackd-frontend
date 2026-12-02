import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AlbumDetails, AlbumSummary, CreateReviewRequest, Review } from '../models/album.model';

@Injectable({
  providedIn: 'root'
})
export class AlbumService {
  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  searchAlbums(query: string, limit: number = 10): Observable<AlbumSummary[]> {
    const params = new HttpParams()
      .set('q', query)
      .set('limit', limit.toString());

    return this.http.get<AlbumSummary[]>(`${this.baseUrl}/albums/search`, { params });
  }

  getAlbumDetails(spotifyAlbumId: string): Observable<AlbumDetails> {
    return this.http.get<AlbumDetails>(`${this.baseUrl}/albums/${spotifyAlbumId}`);
  }

  createReview(spotifyAlbumId: string, review: CreateReviewRequest): Observable<Review> {
    return this.http.post<Review>(`${this.baseUrl}/reviews/albums/${spotifyAlbumId}`, review);
  }

  getAlbumReviews(spotifyAlbumId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.baseUrl}/reviews/albums/${spotifyAlbumId}`);
  }
}

