import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { signToken, COOKIE } from '../../../lib/auth';
import { audit } from '../../../lib/store';

const tries = globalThis.__tries || (globalThis.__tries = new Map());
const DUMMY = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5zQh3Kp6e0M6l8Zy1b8mXb5q5Y5q5Yq';

export async function POST(req) {
  const ip = (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const rec = tries.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - rec.t > 15 * 60e3) { rec.n = 0; rec.t = Date.now(); }
  if (rec.n >= 5) return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });

  const { username, password } = await req.json().catch(() => ({}));
  const okUser = username === process.env.ADMIN_USER;
  const okPass = await bcrypt.compare(String(password || ''), process.env.ADMIN_PASSWORD_HASH || DUMMY);
  if (!(okUser && okPass)) {
    rec.n++; tries.set(ip, rec);
    audit('auth.failed', { ip });
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }
  tries.delete(ip);
  audit('auth.success', { ip }, username);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await signToken(username), { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 1800 });
  return res;
}
