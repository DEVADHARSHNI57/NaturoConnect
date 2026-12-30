import { HttpErrorResponse } from '@angular/common/http';
import { ApiHttpError, toApiHttpError } from './api-error';

describe('toApiHttpError', () => {
  it('preserves ProblemDetails and validation errors', () => {
    const error = toApiHttpError(
      new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: {
          title: 'Validation failed',
          detail: 'Check the submitted values.',
          traceId: 'trace-123',
          errors: {
            Email: ['Enter a valid email address.'],
          },
        },
      }),
    );

    expect(error).toBeInstanceOf(ApiHttpError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('Check the submitted values.');
    expect(error.fieldErrors['Email']).toEqual(['Enter a valid email address.']);
    expect(error.traceId).toBe('trace-123');
  });

  it('normalizes authentication failures without a response body', () => {
    const error = toApiHttpError(
      new HttpErrorResponse({
        status: 401,
        statusText: 'Unauthorized',
      }),
    );

    expect(error.title).toBe('Authentication required');
    expect(error.message).toContain('credentials are invalid');
  });

  it('reports an unavailable API explicitly', () => {
    const error = toApiHttpError(
      new HttpErrorResponse({
        status: 0,
        statusText: 'Unknown Error',
      }),
    );

    expect(error.title).toBe('Network error');
    expect(error.message).toContain('Could not reach the NaturoConnect API');
  });
});
