import { NextRequest, NextResponse } from 'next/server';
import { getApiUrl } from '../../../../../lib/api-url';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'ethioluck_agent_session';
const SESSION_MAX_AGE = 60 * 60 * 24;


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
    const password =
      typeof body.password === 'string' ? body.password : '';

    if (!phone || !password) {
      return NextResponse.json(
        { success: false, error: 'Phone number and password are required.' },
        { status: 400 },
      );
    }

    const apiResponse = await fetch(
      `${apiUrl}/api/v1/auth/agent/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
        cache: 'no-store',
      },
    );

    const data = await apiResponse.json().catch(() => ({}));

    if (!apiResponse.ok || !data.accessToken) {
      return NextResponse.json(
        {
          success: false,
          error: data.message || data.error || 'Agent login failed.',
        },
        { status: apiResponse.status || 502 },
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
    console.error('Agent login proxy error:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to contact the authentication service.' },
      { status: 502 },
    );
  }
}
