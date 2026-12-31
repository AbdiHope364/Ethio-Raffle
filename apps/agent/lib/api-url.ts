export function getApiUrl(): string | null {
  const value = process.env.API_URL?.trim();

  if (!value) return null;

  try {
    const url = new URL(value);

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return null;
    }

    return url.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}
