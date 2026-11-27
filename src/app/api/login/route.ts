import { NextResponse } from 'next/server';
import {
  checkCredentials,
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from 'lib/auth';

export async function POST(req: Request) {
  const { email = '', password = '', remember = false } = await req
    .json()
    .catch(() => ({}));

  if (!checkCredentials(String(email), String(password))) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSessionToken(String(email)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    ...(remember ? { maxAge: SESSION_MAX_AGE } : {}),
  });
  return res;
}
