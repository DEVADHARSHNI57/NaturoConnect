import { HttpErrorResponse } from '@angular/common/http';

export type ApiFieldErrors = Readonly<Record<string, readonly string[]>>;

export class ApiHttpError extends Error {
  constructor(
    readonly status: number,
    readonly title: string,
    message: string,
    readonly fieldErrors: ApiFieldErrors = {},
    readonly traceId?: string,
  ) {
    super(message);
    this.name = 'ApiHttpError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

function readFieldErrors(value: unknown): ApiFieldErrors {
  if (!isRecord(value)) {
    return {};
  }

  const entries = Object.entries(value).flatMap(([field, messages]) => {
    if (!Array.isArray(messages)) {
      return [];
    }

    const strings = messages.filter((message): message is string => typeof message === 'string');
    return strings.length > 0 ? [[field, strings] as const] : [];
  });

  return Object.fromEntries(entries);
}

export function toApiHttpError(error: HttpErrorResponse): ApiHttpError {
  const body = isRecord(error.error) ? error.error : {};
  const rawErrors = body['errors'];
  const fieldErrors = readFieldErrors(rawErrors);
  const errorList = Array.isArray(rawErrors)
    ? rawErrors.filter((message): message is string => typeof message === 'string')
    : [];
  const validationMessages = Object.values(fieldErrors).flat();
  const status = error.status;
  const title =
    readString(body['title']) ??
    (status === 0
      ? 'Network error'
      : status === 401
        ? 'Authentication required'
        : status === 403
          ? 'Access denied'
          : status === 404
            ? 'Not found'
            : 'Request failed');
  const message =
    readString(body['detail']) ??
    readString(body['error']) ??
    (errorList.length > 0
      ? errorList.join(' ')
      : validationMessages.length > 0
        ? validationMessages.join(' ')
        : status === 0
          ? 'Could not reach the NaturoConnect API. Check the connection and try again.'
          : status === 401
            ? 'Your credentials are invalid or the request requires you to sign in.'
            : status === 403
              ? 'You are not authorized to perform this action.'
              : status === 404
                ? 'The requested resource was not found.'
                : `The API request failed with status ${status}.`);

  return new ApiHttpError(
    status,
    title,
    message,
    fieldErrors,
    readString(body['traceId']),
  );
}
