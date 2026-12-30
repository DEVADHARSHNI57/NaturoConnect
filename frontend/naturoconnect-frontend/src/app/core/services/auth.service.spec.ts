import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoginResponse, PatientRegistrationRequest } from '../api/api.models';
import { apiErrorInterceptor } from '../api/api-error.interceptor';
import {
  AuthService,
  PatientRegistrationAutoSignInError,
} from './auth.service';
import { AuthStateService } from './auth-state.service';
import { authTokenInterceptor } from './auth-token.interceptor';

function createLoginResponse(role: string): LoginResponse {
  const payload = {
    exp: Math.floor(Date.now() / 1000) + 3600,
    role,
  };
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  return {
    accessToken: `header.${encodedPayload}.signature`,
    user: {
      id: 21,
      userName: 'Patient One',
      email: 'patient@example.com',
      phoneNumber: null,
    },
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authTokenInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    TestBed.inject(AuthStateService).logout();
  });

  it('registers a patient, then signs them in and establishes a session', () => {
    const requestBody: PatientRegistrationRequest = {
      userName: 'Patient One',
      email: 'patient@example.com',
      phoneNumber: null,
      password: 'StrongPass123!',
      confirmPassword: 'StrongPass123!',
      dateOfBirth: null,
      gender: null,
    };
    let response: ReturnType<AuthStateService['establishSession']> | undefined;

    service.registerPatient(requestBody).subscribe((session) => (response = session));

    const registerRequest = httpTestingController.expectOne(
      'http://localhost:5048/api/Patients/register',
    );
    expect(registerRequest.request.method).toBe('POST');
    expect(registerRequest.request.body).toEqual(requestBody);
    registerRequest.flush(null, { status: 201, statusText: 'Created' });

    const loginRequest = httpTestingController.expectOne('http://localhost:5048/api/Auth/login');
    expect(loginRequest.request.body).toEqual({
      email: 'patient@example.com',
      password: 'StrongPass123!',
    });
    loginRequest.flush(createLoginResponse('Patient'));
    const currentUserRequest = httpTestingController.expectOne(
      'http://localhost:5048/api/Auth/me',
    );
    expect(currentUserRequest.request.headers.get('Authorization')).toMatch(/^Bearer /);
    currentUserRequest.flush({
      id: 21,
      userName: 'Patient One',
      email: 'patient@example.com',
      phoneNumber: null,
    });

    expect(response?.roles).toContain('Patient');
    expect(TestBed.inject(AuthStateService).isAuthenticated()).toBe(true);
  });

  it('reports when registration succeeds but automatic sign-in fails', () => {
    let receivedError: unknown;

    service
      .registerPatient({
        userName: 'Patient One',
        email: 'patient@example.com',
        phoneNumber: null,
        password: 'StrongPass123!',
        confirmPassword: 'StrongPass123!',
        dateOfBirth: null,
        gender: null,
      })
      .subscribe({ error: (error: unknown) => (receivedError = error) });

    httpTestingController
      .expectOne('http://localhost:5048/api/Patients/register')
      .flush(null, { status: 201, statusText: 'Created' });
    httpTestingController
      .expectOne('http://localhost:5048/api/Auth/login')
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(receivedError).toBeInstanceOf(PatientRegistrationAutoSignInError);
    expect((receivedError as Error).message).toContain('Your account was created');
  });
});
