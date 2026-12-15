import { TestBed } from '@angular/core/testing';
import { LoginResponse } from '../api/api.models';
import { AuthStateService } from './auth-state.service';

function createToken(payload: Record<string, unknown>): string {
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `header.${encodedPayload}.signature`;
}

function createLoginResponse(payload: Record<string, unknown>): LoginResponse {
  return {
    accessToken: createToken(payload),
    user: {
      id: 17,
      userName: 'Patient One',
      email: 'patient@example.com',
      phoneNumber: null,
    },
  };
}

describe('AuthStateService', () => {
  let service: AuthStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthStateService);
  });

  afterEach(() => service.logout());

  it('keeps the signed-in user and role in memory', () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;

    service.establishSession(
      createLoginResponse({
        exp: expiresAt,
        'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': 'Patient',
      }),
    );

    expect(service.isAuthenticated()).toBe(true);
    expect(service.currentUser()?.userName).toBe('Patient One');
    expect(service.hasRole('Patient')).toBe(true);
    expect(service.getAccessToken()).not.toBeNull();
  });

  it('clears the token, user, and roles on logout', () => {
    service.establishSession(
      createLoginResponse({
        exp: Math.floor(Date.now() / 1000) + 3600,
        role: ['HospitalAdmin'],
      }),
    );

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.currentUser()).toBeNull();
    expect(service.roles()).toEqual([]);
    expect(service.getAccessToken()).toBeNull();
  });

  it('rejects expired or malformed access tokens', () => {
    expect(() =>
      service.establishSession(
        createLoginResponse({ exp: Math.floor(Date.now() / 1000) - 1, role: 'Patient' }),
      ),
    ).toThrow('The access token is already expired.');

    expect(() =>
      service.establishSession({
        ...createLoginResponse({ exp: Math.floor(Date.now() / 1000) + 3600 }),
        accessToken: 'not-a-jwt',
      }),
    ).toThrow('The server returned a malformed access token.');
  });
});
