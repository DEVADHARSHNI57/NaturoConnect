import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthStateService } from './auth-state.service';

export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const configuredBaseUrl = environment.apiBaseUrl?.trim().replace(/\/+$/, '');
  if (!configuredBaseUrl || !request.url.startsWith(`${configuredBaseUrl}/api/`)) {
    return next(request);
  }

  const accessToken = inject(AuthStateService).getAccessToken();
  if (!accessToken || request.headers.has('Authorization')) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${accessToken}` },
    }),
  );
};
