import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Session } from './session';

interface ErrorBody {
  error?: { code?: string; fields?: Record<string, { code: string }[]> };
}

/** What went wrong, in the same shape for every request. */
export class ApiError {
  constructor(
    readonly code: string,
    /** The error codes of each wrong field, for example { email: ['taken'] }. */
    readonly fields: Record<string, string[]> = {},
  ) {}

  static from(response: HttpErrorResponse): ApiError {
    if (response.status === 0) {
      return new ApiError('offline');
    }

    const error = (response.error as ErrorBody | null)?.error;
    const fields = Object.entries(error?.fields ?? {}).map(
      ([name, errors]) => [name, errors.map(({ code }) => code)] as const,
    );
    return new ApiError(error?.code ?? 'unexpected', Object.fromEntries(fields));
  }
}

/** The only place that reads HTTP errors. The rest of the app receives an ApiError. */
export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(Session);

  return next(request).pipe(
    catchError((response: HttpErrorResponse) => {
      const error = ApiError.from(response);
      if (error.code === 'sign_in_required') {
        session.end();
      }
      return throwError(() => error);
    }),
  );
};
