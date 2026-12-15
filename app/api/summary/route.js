import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../lib/auth';
import { incidents, auditLog, sourceStats, assetSeen } from '../../../lib/store';
import { GUARDRAILS } from '../../../lib/engine';
import { ASSETS, SOURCES } from '../../../lib/assets';
export const runtime = 'nodejs';

export async function GET(req) {
  if (!(await requireAdmin(req))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const levels = { critical: 0, high: 0, medium: 0, low: 0 }, byCategory = {}, trend = Array(7).fill(0).map((_, i) => ({ day: new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString('en', { weekday: 'short' }), n: 0, d: new Date(Date.now() - (6 - i) * 864e5).toDateString() }));
  const pending = [], alerts = [];
  let blocked = 0;
  for (const i of incidents) {
    levels[i.level]++;
    const t = trend.find(x => x.d === new Date(i.ts).toDateString()); if (t) t.n++;
    for (const c of i.categories) if (c.hits.length) byCategory[c.label] = (byCategory[c.label] || 0) + c.hits.length;
    if (i.actions.some(a => a.impact !== 'low' && ['executed', 'simulated'].includes(a.status))) blocked++;
    i.actions.filter(a => a.status === 'pending_approval').forEach(a => pending.push({ incidentId: i.id, asset: i.asset.name, level: i.level, ...a }));
  }
  for (const i of incidents.slice(0, 50)) {
    const top = [...i.categories].sort((a, b) => b.score - a.score)[0];
    alerts.push({ id: i.id, ts: i.ts, asset: i.asset.name, level: i.level, risk: i.risk, correlated: i.correlated, title: top?.hits[0] ? `${top.label}: ${top.hits[0].note}` : 'Low-signal event', actions: i.actions });
  }
  const seen = assetSeen();
  const servers = ASSETS.map(a => {
    const last = incidents.find(i => i.asset.name.toLowerCase() === a.name.toLowerCase());
    return { ...a, lastSeen: seen[a.name.toLowerCase()] || last?.ts || null, lastLevel: last?.level || null };
  });
  const st = sourceStats();
  const sources = SOURCES.map(s => ({ ...s, events: st[s.id]?.events || 0, last: st[s.id]?.last || null }));
  const recent = incidents[0]?.ts ? Date.now() - Date.parse(incidents[0].ts) < 5 * 6e4 : false;
  return NextResponse.json({ total: incidents.length, blocked, levels, byCategory, trend, pending, alerts, servers, sources, live: recent || sources.some(s => s.last && Date.now() - Date.parse(s.last) < 5 * 6e4),
    audit: auditLog.slice(0, 40), guardrails: GUARDRAILS, mode: process.env.RESPONSE_MODE === 'enforce' ? 'enforce' : 'dry-run' });
}
