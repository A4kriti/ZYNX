'use client';
import { useState, useEffect, useCallback } from 'react';

export const LV = { critical: '#EF4444', high: '#F97316', medium: '#EAB308', low: '#22D3EE' };
export function useSummary() {
  const [d, setD] = useState(null);
  const load = useCallback(async () => { const r = await fetch('/api/summary'); if (r.ok) setD(await r.json()); }, []);
  useEffect(() => { load(); const i = setInterval(load, 5000); return () => clearInterval(i); }, [load]);
  return [d, load];
}
export const Card = ({ title, sub, right, children, className = '' }) => (
  <section className={`bg-panel border border-line rounded-xl p-5 ${className}`}>
    {(title || right) && <div className="flex items-start justify-between mb-4"><div><h3 className="font-head text-lg">{title}</h3>{sub && <p className="text-sm text-mute">{sub}</p>}</div>{right}</div>}
    {children}
  </section>
);
export const Badge = ({ level, children }) => <span className="text-xs px-2 py-0.5 rounded border capitalize" style={{ color: LV[level] || '#7C9A90', borderColor: (LV[level] || '#7C9A90') + '66' }}>{children || level}</span>;
export const Page = ({ title, sub, children }) => <div className="space-y-6"><div><h1 className="font-head text-3xl">{title}</h1><p className="text-mute mt-1">{sub}</p></div>{children}</div>;
export const Empty = ({ children }) => <p className="text-sm text-mute py-6">{children}</p>;
export const ago = (ts) => ts ? new Date(ts).toLocaleString() : 'No data yet';
export async function post(url, body) { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return r.ok ? r.json() : null; }