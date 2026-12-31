import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getApiUrl(): string | null {
  const value = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || '').trim();
  if (!value) return null;

  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    return url.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiUrl = getApiUrl();
    if (!apiUrl) {
      return NextResponse.json(
        { success: false, error: 'Authentication service is not configured.' },
        { status: 500 },
      );
    }

    const body = await request.json();
    const token = typeof body.token === 'string' ? body.token : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const response = await fetch(`${apiUrl}/api/v1/auth/seller/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
      cache: 'no-store',
    });
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch {
    console.error('Seller password reset proxy failed.');
    return NextResponse.json(
      { success: false, error: 'Unable to contact the authentication service.' },
      { status: 502 },
    );
  }
}
