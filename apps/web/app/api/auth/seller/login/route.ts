import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'ethioluck_seller_session';
const SESSION_MAX_AGE = 60 * 60 * 24;

function getApiUrl(): string | null {
  const value = (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    ''
  ).trim();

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

    const phone =
      typeof body.phone === 'string' ? body.phone.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password =
      typeof body.password === 'string' ? body.password : '';

    if ((!phone && !email) || !password) {
      return NextResponse.json(
        { success: false, error: 'Email or phone number and password are required.' },
        { status: 400 },
      );
    }

    const response = await fetch(
      `${apiUrl}/api/v1/auth/seller/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(email ? { email, password } : { phone, password }),
        cache: 'no-store',
      },
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.accessToken) {
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || data.error || 'Seller login failed.';

      return NextResponse.json(
        { success: false, error: message },
        { status: response.ok ? 502 : response.status },
      );
    }

    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    });

    return NextResponse.json({
      success: true,
      user: data.user,
    });
  } catch (error) {
    console.error('Seller login proxy error:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to contact the authentication service.' },
      { status: 502 },
    );
  }
}
