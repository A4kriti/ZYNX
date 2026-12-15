import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../lib/auth';
import { decide } from '../../../lib/engine';
export const runtime = 'nodejs';
export async function POST(req) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { incidentId, actionId, decision, reason } = await req.json().catch(() => ({}));
  if (!['approve', 'reject'].includes(decision)) return NextResponse.json({ error: 'Bad decision' }, { status: 400 });
  const inc = await decide(incidentId, actionId, decision, admin, reason);
  return inc ? NextResponse.json(inc) : NextResponse.json({ error: 'Not pending' }, { status: 404 });
}
