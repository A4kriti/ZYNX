import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { requireAdmin } from '../../../lib/auth';
import { handle } from '../../../lib/engine';
import { normalize } from '../../../lib/ingest';
import { touchSource, touchAsset } from '../../../lib/store';
import { SOURCES } from '../../../lib/assets';
export const runtime = 'nodejs';

function keyOk(req) {
  const k = req.headers.get('x-ingest-key') || '', v = process.env.INGEST_KEY || '';
  return v.length >= 24 && k.length === v.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(v));
}
export async function POST(req) {
  if (!keyOk(req) && !(await requireAdmin(req))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const b = await req.json().catch(() => null);
  if (!b || !SOURCES.some(s => s.id === b.source) || !Array.isArray(b.rows)) return NextResponse.json({ error: 'Need {source: sysmon|oracle|firewall|zeek, rows: [], asset: {name}}' }, { status: 400 });
  const { events, text } = normalize(b.source, b.rows);
  touchSource(b.source, b.rows.length);
  const name = String(b.asset?.name || 'unknown-asset').slice(0, 60); touchAsset(name);
  const inc = await handle({ text: text.slice(0, 20000), events, asset: { name, criticality: b.asset?.criticality } });
  return NextResponse.json({ id: inc.id, risk: inc.risk, level: inc.level });
}
