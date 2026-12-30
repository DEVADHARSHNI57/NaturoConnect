import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthStateService } from './auth-state.service';
import { authTokenInterceptor } from './auth-token.interceptor';

function createToken(): string {
  const payload = {
    exp: Math.floor(Date.now() / 1000) + 3600,
    role: 'Patient',
  };
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `header.${encodedPayload}.signature`;
}

describe('authTokenInterceptor', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;
  let authState: AuthStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authTokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
    authState = TestBed.inject(AuthStateService);
  });

  afterEach(() => {
    httpTestingController.verify();
    authState.logout();
  });

  it('adds a bearer token only to requests for the configured backend API', () => {
    authState.establishSession({
      accessToken: createToken(),
      user: {
        id: 1,
        userName: 'Patient',
        email: 'patient@example.com',
        phoneNumber: null,
      },
    });

    httpClient.get('http://localhost:5048/api/Patients/me').subscribe();
    httpClient.get('https://other.example/api/resource').subscribe();

    const backendRequest = httpTestingController.expectOne(
      'http://localhost:5048/api/Patients/me',
    );
    const externalRequest = httpTestingController.expectOne(
      'https://other.example/api/resource',
    );
    expect(backendRequest.request.headers.get('Authorization')).toBe(
      `Bearer ${authState.getAccessToken()}`,
    );
    expect(externalRequest.request.headers.has('Authorization')).toBe(false);

    backendRequest.flush({});
    externalRequest.flush({});
  });
});
