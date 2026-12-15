'use client';
import { useState, useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { Card, Page, LV, post } from '../../../components/ui';
import { simulateTelemetry, SAMPLE } from '../../../lib/sim';

function Gauge({ risk, level }) {
  const arc = useRef(null), num = useRef(null);
  useLayoutEffect(() => { const o = { v: 0 }; const t = gsap.to(o, { v: risk, duration: 1.4, ease: 'power3.out', onUpdate() { arc.current.style.strokeDashoffset = 100 - o.v; num.current.textContent = Math.round(o.v); } }); return () => t.kill(); }, [risk]);
  return (<svg viewBox="0 0 200 115" className="w-64 max-w-full" role="img" aria-label={`Risk ${risk} of 100, ${level}`}>
    <path d="M10 105 A90 90 0 0 1 190 105" fill="none" stroke="#1F2E29" strokeWidth="14" pathLength="100" />
    <path ref={arc} d="M10 105 A90 90 0 0 1 190 105" fill="none" stroke={LV[level]} strokeWidth="14" pathLength="100" strokeDasharray="100" strokeDashoffset="100" />
    <text ref={num} x="100" y="92" textAnchor="middle" fontSize="46" fill="#fff">0</text><text x="100" y="112" textAnchor="middle" fontSize="11" fill="#7C9A90">{level} risk</text></svg>);
}

export default function Analysis() {
  const [f, setF] = useState({ text: '', url: '', message: '', password: '', asset: 'Application Server', critical: false, behavior: false });
  const [inc, setInc] = useState(null), [busy, setBusy] = useState(false), res = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  useLayoutEffect(() => { if (inc) gsap.fromTo(res.current.querySelectorAll('[data-row]'), { opacity: 0, x: -14 }, { opacity: 1, x: 0, stagger: .06, duration: .35 }); }, [inc?.id]);
  async function run() {
    setBusy(true);
    setInc(await post('/api/analyze', { ...f, events: f.behavior ? simulateTelemetry() : [], asset: { name: f.asset, criticality: f.critical ? 'critical' : 'standard' } }));
    setBusy(false);
  }
  return (
    <Page title="Behavioural Analysis" sub="Inspect a sample for SQL injection, buffer overflow, phishing, weak passwords, social engineering and data disclosure. Nothing is executed.">
      <div className="grid xl:grid-cols-[420px_1fr] gap-4">
        <Card title="Sample to inspect"><div className="space-y-3">
          <label className="block text-sm">Asset<input className="field mt-1" value={f.asset} onChange={set('asset')} /></label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={f.critical} onChange={set('critical')} />Critical asset (every action needs approval)</label>
          <label className="block text-sm">Request or file content<textarea rows={3} className="field mt-1" value={f.text} onChange={set('text')} /></label>
          <label className="block text-sm">Link<input className="field mt-1" value={f.url} onChange={set('url')} placeholder="https://" /></label>
          <label className="block text-sm">Email or chat text<textarea rows={3} className="field mt-1" value={f.message} onChange={set('message')} /></label>
          <label className="block text-sm">Password to audit (scored, never stored)<input type="password" autoComplete="off" className="field mt-1" value={f.password} onChange={set('password')} /></label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={f.behavior} onChange={set('behavior')} />Include simulated ransomware-like telemetry</label>
          <div className="flex gap-2"><button onClick={run} disabled={busy} className="btn flex-1 bg-mint text-bg">{busy ? 'Analysing…' : 'Run analysis'}</button><button onClick={() => setF({ ...f, ...SAMPLE, behavior: true })} className="btn border border-line">Load test sample</button></div>
        </div></Card>
        <div ref={res} className="space-y-4">
          {!inc ? <Card><p className="text-mute">Results appear here after you run an analysis.</p></Card> : <>
            <Card><div className="flex flex-wrap items-center gap-6"><Gauge risk={inc.risk} level={inc.level} /><div className="max-w-md"><h2 className="font-head text-2xl capitalize">{inc.level} risk on {inc.asset.name}</h2><p className="text-mute mt-1 text-sm">{inc.correlated ? 'A weakness and live ransomware-like behaviour were both found, so the score was raised.' : 'All sources are scored together.'} Mode: {inc.mode}. Approve pending actions on the Automated Response page.</p></div></div></Card>
            <Card title="What was found">{inc.categories.map(c => (
              <div key={c.key} data-row className="grid grid-cols-[170px_1fr] gap-4 py-3 border-t border-line first:border-0"><div><div className="text-sm">{c.label}</div><div className="mt-1 h-1.5 bg-line rounded-full"><div className="h-full rounded-full" style={{ width: `${c.score * 100}%`, background: c.score >= .6 ? LV.critical : c.score >= .3 ? LV.medium : LV.low }} /></div></div>
                <ul className="text-sm text-mute space-y-0.5">{c.hits.length ? c.hits.map(h => <li key={h.id}>{h.note}</li>) : <li>Nothing suspicious.</li>}</ul></div>))}</Card>
          </>}
        </div>
      </div>
    </Page>
  );
}
