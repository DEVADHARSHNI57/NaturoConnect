import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStateService } from '../auth/auth-state.service';
import { toApiHttpError } from './api-error';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      if (error.status === 401) {
        const currentUrl = router.url.split('?')[0];
        authState.logout();

        if (
          currentUrl === '/admin' ||
          currentUrl.startsWith('/admin/') ||
          currentUrl.startsWith('/patient/')
        ) {
          void router.navigate(['/sign-in'], {
            queryParams: { returnUrl: router.url },
          });
        }
      }

      return throwError(() => toApiHttpError(error));
    }),
  );
};
