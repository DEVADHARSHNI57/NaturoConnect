import { Injectable, inject } from '@angular/core';
import { catchError, map, Observable, switchMap, throwError } from 'rxjs';
import { AuthApiService } from '../api/auth-api.service';
import { LoginRequest, PatientRegistrationRequest } from '../api/api.models';
import { PatientApiService } from '../api/patient-api.service';
import { AuthSession, AuthStateService } from './auth-state.service';

export class PatientRegistrationAutoSignInError extends Error {
  constructor(readonly originalError: unknown) {
    super(
      'Your account was created, but automatic sign-in failed. Please sign in with your new account.',
      { cause: originalError },
    );
    this.name = 'PatientRegistrationAutoSignInError';
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authApi = inject(AuthApiService);
  private readonly patientApi = inject(PatientApiService);
  private readonly authState = inject(AuthStateService);

  login(request: LoginRequest): Observable<AuthSession> {
    return this.authApi.login(request).pipe(
      switchMap((response) => {
        this.authState.establishSession(response);
        return this.authApi.getCurrentUser().pipe(
          map((currentUser) => this.authState.updateCurrentUser(currentUser)),
          catchError((error: unknown) => {
            this.authState.logout();
            return throwError(() => error);
          }),
        );
      }),
    );
  }

  registerPatient(request: PatientRegistrationRequest): Observable<AuthSession> {
    return this.patientApi.register(request).pipe(
      switchMap(() =>
        this.login({ email: request.email, password: request.password }).pipe(
          catchError((error: unknown) =>
            throwError(() => new PatientRegistrationAutoSignInError(error)),
          ),
        ),
      ),
    );
  }

  logout(): void {
    this.authState.logout();
  }
}
