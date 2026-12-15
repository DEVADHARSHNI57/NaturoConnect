import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserResponse,
} from './api.models';
import { apiUrl } from './api-url';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);

  register(request: RegisterRequest): Observable<void> {
    return this.http.post<void>(apiUrl('Auth/register'), request);
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(apiUrl('Auth/login'), request);
  }

  getCurrentUser(): Observable<UserResponse> {
    return this.http.get<UserResponse>(apiUrl('Auth/me'));
  }

  changePassword(request: ChangePasswordRequest): Observable<void> {
    return this.http.post<void>(apiUrl('Auth/change-password'), request);
  }
}
