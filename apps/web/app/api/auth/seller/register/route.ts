import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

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

    const payload = {
      phone: typeof body.phone === 'string' ? body.phone.trim() : '',
      fullName: typeof body.fullName === 'string' ? body.fullName.trim() : '',
      email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
      password: typeof body.password === 'string' ? body.password : '',
      businessName:
        typeof body.businessName === 'string' ? body.businessName.trim() : '',
      prizeCategory:
        typeof body.prizeCategory === 'string' ? body.prizeCategory.trim() || undefined : undefined,
      companyName:
        typeof body.companyName === 'string' ? body.companyName.trim() : '',
      tinNumber: typeof body.tinNumber === 'string' ? body.tinNumber.trim() : '',
      address: typeof body.address === 'string' ? body.address.trim() : '',
      city: typeof body.city === 'string' ? body.city.trim() : '',
      subcity: typeof body.subcity === 'string' ? body.subcity.trim() : undefined,
      registrationNumber:
        typeof body.registrationNumber === 'string'
          ? body.registrationNumber.trim()
          : undefined,
      faydaId: typeof body.faydaId === 'string' ? body.faydaId.trim() : undefined,
      payoutAccount:
        typeof body.payoutAccount === 'string'
          ? body.payoutAccount.trim()
          : undefined,
    };

    if (
      !payload.phone ||
      !payload.fullName ||
      !payload.email ||
      !payload.password ||
      !payload.businessName ||
      !payload.companyName ||
      !payload.tinNumber ||
      !payload.address ||
      !payload.city
    ) {
      return NextResponse.json(
        { success: false, error: 'Please complete all required registration fields.' },
        { status: 400 },
      );
    }

    const response = await fetch(
      `${apiUrl}/api/v1/auth/seller/register`,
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
            : data.message || data.error || 'Unable to submit seller application.',
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Seller registration proxy error:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to contact the registration service.' },
      { status: 502 },
    );
  }
}
