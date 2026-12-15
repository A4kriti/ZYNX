'use client';
import { Card, Badge, Page, Empty, useSummary, ago } from '../../../components/ui';
export default function Alerts() {
  const [d] = useSummary(); if (!d) return null;
  return (<Page title="Alerts & Incidents" sub="Every analysed event with its risk score and response status.">
    <Card>{d.alerts.length === 0 ? <Empty>No incidents recorded.</Empty> : d.alerts.map(a => (
      <div key={a.id} className="py-3 border-t border-line first:border-0">
        <div className="flex items-center justify-between"><div><div>{a.title}</div><div className="text-xs text-mute">{a.asset} · risk {a.risk}/100{a.correlated ? ' · weakness + live behaviour' : ''} · {ago(a.ts)}</div></div><Badge level={a.level} /></div>
        <div className="mt-2 flex flex-wrap gap-2">{a.actions.map(x => <span key={x.id} className="text-xs text-mute border border-line rounded px-2 py-0.5">{x.label}: {x.status.replace('_', ' ')}</span>)}</div>
      </div>))}</Card>
  </Page>);
}
