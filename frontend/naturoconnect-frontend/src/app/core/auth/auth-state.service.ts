import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LoginResponse, UserResponse } from '../api/api.models';
import { getDefaultAuthenticatedRoute } from './auth-navigation';

const roleClaimTypes = [
  'role',
  'roles',
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role',
] as const;

export interface AuthSession {
  accessToken: string;
  currentUser: UserResponse;
  roles: readonly string[];
  expiresAt: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodeTokenPayload(token: string): Record<string, unknown> {
  const payloadPart = token.split('.')[1];
  if (!payloadPart) {
    throw new Error('The server returned a malformed access token.');
  }

  try {
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binaryPayload = atob(paddedBase64);
    const bytes = Uint8Array.from(binaryPayload, (character) => character.charCodeAt(0));
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));

    if (!isRecord(payload)) {
      throw new Error('The token payload is not an object.');
    }

    return payload;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'The token payload is not an object.') {
      throw new Error('The server returned a malformed access token.', { cause: error });
    }

    throw new Error('The server returned a malformed access token.', { cause: error });
  }
}

function getRoles(payload: Record<string, unknown>): string[] {
  const roleValues = roleClaimTypes.flatMap((claimType) => {
    const claim = payload[claimType];
    if (typeof claim === 'string') {
      return [claim];
    }

    if (Array.isArray(claim)) {
      return claim.filter((role): role is string => typeof role === 'string');
    }

    return [];
  });

  return [...new Set(roleValues)];
}

function getProtectedReturnUrl(url: string): string | null {
  const path = url.split(/[?#]/, 1)[0];

  return path === '/patient' ||
    path.startsWith('/patient/') ||
    path === '/admin' ||
    path.startsWith('/admin/')
    ? url
    : null;
}

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly router = inject(Router, { optional: true });
  private readonly session = signal<AuthSession | null>(null);
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;

  readonly currentUser = computed(() => this.session()?.currentUser ?? null);
  readonly roles = computed(() => this.session()?.roles ?? []);
  readonly isAuthenticated = computed(() => this.session() !== null);

  establishSession(response: LoginResponse): AuthSession {
    if (!response.accessToken.trim() || !response.user) {
      throw new Error('The server returned an invalid login response.');
    }

    const payload = decodeTokenPayload(response.accessToken);
    const expiration = payload['exp'];
    if (typeof expiration !== 'number' || !Number.isFinite(expiration)) {
      throw new Error('The access token has no valid expiration time.');
    }

    const expiresAt = expiration * 1000;
    if (expiresAt <= Date.now()) {
      throw new Error('The access token is already expired.');
    }

    const session: AuthSession = {
      accessToken: response.accessToken,
      currentUser: response.user,
      roles: getRoles(payload),
      expiresAt,
    };

    this.clearExpiryTimer();
    this.session.set(session);
    this.expiryTimer = setTimeout(() => {
      if (this.session()?.accessToken === session.accessToken) {
        const returnUrl = getProtectedReturnUrl(this.router?.url ?? '');
        this.logout();
        if (returnUrl && this.router) {
          void this.router.navigate(['/sign-in'], { queryParams: { returnUrl } });
        }
      }
    }, expiresAt - Date.now());

    return session;
  }

  getAccessToken(): string | null {
    const session = this.session();
    if (!session) {
      return null;
    }

    if (session.expiresAt <= Date.now()) {
      this.logout();
      return null;
    }

    return session.accessToken;
  }

  updateCurrentUser(currentUser: UserResponse): AuthSession {
    if (!this.getAccessToken()) {
      throw new Error('Cannot update the user outside an active authenticated session.');
    }

    const currentSession = this.session();
    if (!currentSession) {
      throw new Error('The authenticated session is no longer available.');
    }

    const updatedSession = { ...currentSession, currentUser };
    this.session.set(updatedSession);
    return updatedSession;
  }

  hasRole(role: string): boolean {
    return this.getAccessToken() !== null && this.roles().includes(role);
  }

  defaultRoute(): string {
    return this.getAccessToken()
      ? getDefaultAuthenticatedRoute(this.roles())
      : '/access-denied';
  }

  logout(): void {
    this.clearExpiryTimer();
    this.session.set(null);
  }

  private clearExpiryTimer(): void {
    if (this.expiryTimer !== undefined) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = undefined;
    }
  }
}
