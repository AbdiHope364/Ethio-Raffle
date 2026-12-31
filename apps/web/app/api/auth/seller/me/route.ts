import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'ethioluck_seller_session';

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

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated.' },
        { status: 401 },
      );
    }

    const apiUrl = getApiUrl();

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, error: 'Authentication service is not configured.' },
        { status: 500 },
      );
    }

    const response = await fetch(`${apiUrl}/api/v1/seller/profile`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401 || response.status === 403) {
      cookieStore.delete(COOKIE_NAME);

      return NextResponse.json(
        { success: false, error: 'Your session has expired. Please log in again.' },
        { status: response.status },
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          error: data.message || data.error || 'Unable to load seller profile.',
        },
        { status: response.status },
      );
    }

    return NextResponse.json({
      success: true,
      seller: data,
    });
  } catch (error) {
    console.error('Seller profile proxy error:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to contact the seller service.' },
      { status: 502 },
    );
  }
}
