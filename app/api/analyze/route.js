import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../lib/auth';
import { handle } from '../../../lib/engine';
export const runtime = 'nodejs';
export async function POST(req) {
  if (!(await requireAdmin(req))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  const lim = (s, n) => String(s || '').slice(0, n);
  const inc = await handle({ text: lim(b.text, 20000), url: lim(b.url, 2000), message: lim(b.message, 20000), password: lim(b.password, 200),
    events: Array.isArray(b.events) ? b.events.slice(0, 5000) : [], asset: b.asset || {} });
  return NextResponse.json(inc);
}
