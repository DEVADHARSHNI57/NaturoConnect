import { environment } from '../../../environments/environment';

export function apiUrl(path: string): string {
  const baseUrl = environment.apiBaseUrl?.trim().replace(/\/+$/, '');
  if (!baseUrl) {
    throw new Error('The API base URL is not configured for this build.');
  }

  return `${baseUrl}/api/${path.replace(/^\/+/, '')}`;
}
