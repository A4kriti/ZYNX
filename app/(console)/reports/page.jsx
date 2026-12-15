'use client';
import { Card, Page, useSummary } from '../../../components/ui';
export default function Reports() {
  const [d] = useSummary(); if (!d) return null;
  const csv = () => {
    const rows = [['time', 'asset', 'level', 'risk', 'finding'], ...d.alerts.map(a => [a.ts, a.asset, a.level, a.risk, a.title.replace(/,/g, ';')])];
    const url = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'incidents.csv' }).click();
  };
  return (<Page title="Reports & Analytics" sub="Export incident data for your thesis evaluation.">
    <Card title="Summary"><p className="text-sm">{d.total} incidents, {d.blocked} contained, {d.pending.length} awaiting approval.</p><button onClick={csv} className="btn bg-mint text-bg mt-4">Download incidents (CSV)</button></Card>
  </Page>);
}
