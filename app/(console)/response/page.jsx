'use client';
import { Card, Badge, Page, Empty, useSummary, post } from '../../../components/ui';
export default function Response() {
  const [d, load] = useSummary(); if (!d) return null;
  const decide = async (p, decision) => { await post('/api/respond', { incidentId: p.incidentId, actionId: p.id, decision }); load(); };
  return (<Page title="Automated Response" sub={`Mode: ${d.mode}. High-impact actions always need your approval.`}>
    <Card title="Waiting for approval">{d.pending.length === 0 ? <Empty>Nothing pending.</Empty> : d.pending.map(p => (
      <div key={p.incidentId + p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 border-t border-line first:border-0">
        <div><div>{p.label}</div><div className="text-xs text-mute">{p.asset} · {p.impact} impact</div></div>
        <div className="flex items-center gap-2"><Badge level={p.level} /><button onClick={() => decide(p, 'approve')} className="btn bg-mint text-bg">Approve</button><button onClick={() => decide(p, 'reject')} className="btn border border-line">Reject</button></div>
      </div>))}</Card>
    <Card title="Guardrails"><p className="text-sm text-mute">{d.guardrails.humanRequired} {d.guardrails.autoRule}</p><p className="text-sm text-mute mt-2">Never done: {d.guardrails.prohibited.join('; ')}.</p></Card>
  </Page>);
}
