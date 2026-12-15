import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const S = globalThis.__gs || (globalThis.__gs = { incidents: [], audit: [], last: '0'.repeat(64) });
export const incidents = S.incidents;
export const auditLog = S.audit;

// Tamper-evident audit trail: each entry hashes the previous one (hash chain).
export function audit(event, data = {}, actor = 'system') {
  const entry = { ts: new Date().toISOString(), actor, event, data, prev: S.last };
  entry.hash = crypto.createHash('sha256').update(JSON.stringify(entry)).digest('hex');
  S.last = entry.hash;
  S.audit.unshift(entry);
  try {
    const dir = path.join(process.cwd(), 'data'); fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'audit.jsonl'), JSON.stringify(entry) + '\n');
  } catch {}
  return entry;
}

// Data-source and asset activity (for the Data Sources / Servers pages)
S.sources = S.sources || {};
S.seen = S.seen || {};
export function touchSource(name, count) {
  const s = S.sources[name] || { events: 0, last: null };
  s.events += count; s.last = new Date().toISOString(); S.sources[name] = s;
}
export const sourceStats = () => S.sources;
export const touchAsset = (name) => { S.seen[name.toLowerCase()] = new Date().toISOString(); };
export const assetSeen = () => S.seen;
