import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const locale = body?.locale === 'zh' ? 'zh' : 'en';
  const response = NextResponse.json({ locale });
  response.cookies.set('aimforge-locale', locale, {
    path: '/',
    maxAge: 31_536_000,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  return response;
}
