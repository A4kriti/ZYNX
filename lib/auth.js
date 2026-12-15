import { SignJWT, jwtVerify } from 'jose';
export const COOKIE = 'gs_admin';
const key = () => new TextEncoder().encode(process.env.JWT_SECRET || '');

export async function signToken(user) {
  if ((process.env.JWT_SECRET || '').length < 32) throw new Error('JWT_SECRET must be 32+ chars');
  return new SignJWT({ role: 'admin', user }).setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt().setExpirationTime('30m').sign(key());
}
export async function verifyToken(t) {
  if (!t) return null;
  try { const { payload } = await jwtVerify(t, key()); return payload.role === 'admin' ? payload.user : null; }
  catch { return null; }
}
// Defense in depth: every API route re-checks the admin role.
export async function requireAdmin(req) { return verifyToken(req.cookies.get(COOKIE)?.value); }
