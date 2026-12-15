'use client';
import { Card, Page, useSummary, ago } from '../../../components/ui';
export default function Sources() {
  const [d] = useSummary(); if (!d) return null;
  return (<Page title="Data Sources" sub="Log forwarders send rows to POST /api/ingest with the x-ingest-key header.">
    <div className="grid md:grid-cols-2 gap-4">{d.sources.map(s => <Card key={s.id} title={s.label} sub={s.feeds}>
      <p className="text-sm">{s.events} events received</p><p className="text-xs text-mute">Last: {ago(s.last)}</p><p className={`text-sm mt-2 ${s.last ? 'text-mint' : 'text-mute'}`}>{s.last ? 'Receiving' : 'Not connected'}</p></Card>)}</div>
    <Card title="Example forwarder call"><pre className="text-xs text-mute overflow-x-auto">{`curl -X POST http://SERVER:3000/api/ingest \\
  -H "x-ingest-key: $INGEST_KEY" -H "Content-Type: application/json" \\
  -d '{"source":"sysmon","asset":{"name":"File Storage Server"},
       "rows":[{"EventID":1,"Image":"C:\\\\Windows\\\\powershell.exe","ParentImage":"C:\\\\Office\\\\WINWORD.EXE","CommandLine":"..."}]}'`}</pre></Card>
  </Page>);
}
