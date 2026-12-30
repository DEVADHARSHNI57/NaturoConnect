import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { resolveAuthenticatedRoute } from './auth-navigation';
import { AuthStateService } from './auth-state.service';

export function requireRoles(allowedRoles: readonly string[]): CanActivateChildFn {
  return (_route, state) => {
    const authState = inject(AuthStateService);
    const router = inject(Router);

    if (!authState.getAccessToken()) {
      return router.createUrlTree(['/sign-in'], {
        queryParams: { returnUrl: state.url },
      });
    }

    return allowedRoles.some((role) => authState.hasRole(role))
      ? true
      : router.createUrlTree(['/access-denied']);
  };
}

export const guestGuard: CanActivateFn = (route) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  return authState.getAccessToken()
    ? router.parseUrl(
        resolveAuthenticatedRoute(
          authState.roles(),
          route.queryParamMap.get('returnUrl'),
        ),
      )
    : true;
};

export const patientGuard = requireRoles(['Patient']);
export const adminGuard = requireRoles(['HospitalAdmin', 'SuperAdmin']);
