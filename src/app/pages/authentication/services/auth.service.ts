// src/app/pages/authentication/services/auth.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { BaseHttpService } from '../../../cores/services/http.service';
import { ApiResponse } from '../../../cores/interfaces/response.interface';
import {
  UserData,
  LoginDto,
  AuthResponse,
  RegisterDto,
  AuthResponseData,
} from '../interfaces/auth.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService extends BaseHttpService {
  private readonly apiUrl = 'http://localhost:3000/auth';

  constructor(http: HttpClient) {
    super(http);
  }

  loginApi(credentials: LoginDto): Observable<AuthResponse> {
    return this.post<AuthResponse>(`${this.apiUrl}/login`, credentials);
  }

  registerApi(userData: RegisterDto): Observable<AuthResponse> {
    return this.post<AuthResponse>(`${this.apiUrl}/signup`, userData);
  }

  getProfileApi(): Observable<ApiResponse<UserData>> {
    return this.get<ApiResponse<UserData>>(`${this.apiUrl}/profile`);
  }

  refreshTokenApi(refreshToken: string): Observable<ApiResponse<{ accessToken: string }>> {
    return this.post<ApiResponse<{ accessToken: string }>>(
      `${this.apiUrl}/refresh`,
      { refresh_token: refreshToken }
    );
  }

  storeAuthData(authData: AuthResponseData): void {
    try {
      const { user, tokens } = authData;
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('currentUser', JSON.stringify(user));
    } catch (error) {
      console.error('Error storing auth data:', error);
    }
  }

  getStoredAuthData(): { user: UserData | null; token: string | null } {
    try {
      const token = localStorage.getItem('accessToken');
      const userStr = localStorage.getItem('currentUser');
      const user = userStr ? JSON.parse(userStr) : null;

      return { user, token };
    } catch (error) {
      console.error('Error getting stored auth data:', error);
      return { user: null, token: null };
    }
  }

  clearAuthData(): void {
    try {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('currentUser');
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  }

  isAuthenticated(): boolean {
    const { token, user } = this.getStoredAuthData();
    return !!(token && user);
  }

  getCurrentUser(): UserData | null {
    return this.getStoredAuthData().user;
  }

  getToken(): string | null {
    return this.getStoredAuthData().token;
  }
}