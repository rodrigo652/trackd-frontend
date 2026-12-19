import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ExtendedUserProfile, UpdateUserProfileRequest } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly baseUrl = 'http://localhost:8080/api/users';

  constructor(private http: HttpClient) {}

  getPublicProfile(username: string): Observable<ExtendedUserProfile> {
    return this.http.get<ExtendedUserProfile>(`${this.baseUrl}/${encodeURIComponent(username)}`);
  }

  updateMyProfile(request: UpdateUserProfileRequest): Observable<ExtendedUserProfile> {
    return this.http.patch<ExtendedUserProfile>(`${this.baseUrl}/me`, request);
  }
}
