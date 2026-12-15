'use client';
import { Card, Page, useSummary } from '../../../components/ui';
export default function Audit() {
  const [d] = useSummary(); if (!d) return null;
  return (<Page title="Audit Logs" sub="Each entry includes the hash of the one before it; editing history breaks the chain.">
    <Card><div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-mute"><tr><th className="py-2">Time</th><th>Actor</th><th>Event</th><th>Hash</th></tr></thead>
      <tbody>{d.audit.map(e => <tr key={e.hash} className="border-t border-line"><td className="py-2 whitespace-nowrap">{new Date(e.ts).toLocaleString()}</td><td>{e.actor}</td><td>{e.event}</td><td className="text-mute">{e.hash.slice(0, 14)}…</td></tr>)}</tbody></table></div></Card>
  </Page>);
}
