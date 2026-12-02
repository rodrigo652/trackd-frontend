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

