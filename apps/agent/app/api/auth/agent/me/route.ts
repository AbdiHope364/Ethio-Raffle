import { NextResponse } from 'next/server';
import { getApiUrl } from '../../../../../lib/api-url';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'ethioluck_agent_session';


export async function GET() {
  try {
    const apiUrl = getApiUrl();

    if (!apiUrl) {
      return NextResponse.json(
        { success: false, error: 'Authentication service is not configured.' },
        { status: 500 },
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated.' },
        { status: 401 },
      );
    }

    const apiResponse = await fetch(
      `${apiUrl}/api/v1/auth/agent/me`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      },
    );

    const data = await apiResponse.json().catch(() => ({}));

    if (!apiResponse.ok) {
      if (apiResponse.status === 401 || apiResponse.status === 403) {
        cookieStore.delete(COOKIE_NAME);
      }

      return NextResponse.json(
        {
          success: false,
          error: data.message || data.error || 'Agent session is invalid.',
        },
        { status: apiResponse.status },
      );
    }

    return NextResponse.json({
      success: true,
      agent: data,
    });
  } catch (error) {
    console.error('Agent session verification error:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to verify agent session.' },
      { status: 502 },
    );
  }
}
