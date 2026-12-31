import { NextRequest, NextResponse } from 'next/server';
import { getApiUrl } from '../../../../../lib/api-url';

export const dynamic = 'force-dynamic';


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

    const payload = {
      phone: typeof body.phone === 'string' ? body.phone.trim() : '',
      email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
      password: typeof body.password === 'string' ? body.password : '',
      fullName: typeof body.fullName === 'string' ? body.fullName.trim() : '',
      businessName:
        typeof body.businessName === 'string' ? body.businessName.trim() : '',
      region: typeof body.region === 'string' ? body.region.trim() : '',
    };

    if (!payload.phone || !payload.email || !payload.password || !payload.fullName) {
      return NextResponse.json(
        { success: false, error: 'Name, email, phone number, and password are required.' },
        { status: 400 },
      );
    }

    const response = await fetch(
      `${apiUrl}/api/v1/auth/agent/register`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
      },
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          error: Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || data.error || 'Unable to submit application.',
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Agent registration proxy error:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to contact the registration service.' },
      { status: 502 },
    );
  }
}
