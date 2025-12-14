import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'bria',
    time: new Date().toISOString(),
    env: {
      hasBriaToken: !!process.env.BRIA_API_TOKEN,
      hasFalKey: !!process.env.FAL_KEY,
      hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
      hasPublicAppUrl: !!process.env.NEXT_PUBLIC_APP_URL,
    },
  });
}


