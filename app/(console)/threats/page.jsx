'use client';
import { Card, Page, Empty, useSummary } from '../../../components/ui';
export default function Threats() {
  const [d] = useSummary(); if (!d) return null;
  const rows = Object.entries(d.byCategory).sort((a, b) => b[1] - a[1]), max = rows[0]?.[1] || 1;
  return (<Page title="Threat Monitoring" sub="What the detectors are finding, by weakness and behaviour type.">
    <Card title="Findings by category">{rows.length === 0 ? <Empty>No findings yet.</Empty> : rows.map(([k, n]) => <div key={k} className="mb-3"><div className="flex justify-between text-sm"><span>{k}</span><span>{n}</span></div><div className="h-2 bg-line rounded-full mt-1"><div className="h-full bg-cyan rounded-full" style={{ width: `${n / max * 100}%` }} /></div></div>)}</Card>
  </Page>);
}
