import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../lib/auth';
import { auditLog } from '../../../lib/store';
import { GUARDRAILS } from '../../../lib/engine';
export const runtime = 'nodejs';
export async function GET(req) {
  if (!(await requireAdmin(req))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  return NextResponse.json({ audit: auditLog.slice(0, 50), guardrails: GUARDRAILS });
}
