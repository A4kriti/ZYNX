'use client';
import { Card, Badge, Page, useSummary, ago } from '../../../components/ui';
export default function Servers() {
  const [d] = useSummary(); if (!d) return null;
  return (<Page title="Servers & Endpoints" sub="Registered infrastructure. Edit lib/assets.js to match your network.">
    <Card><div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-mute"><tr><th className="py-2">Server</th><th>IP address</th><th>Type</th><th>Last event</th><th>Latest risk</th></tr></thead>
      <tbody>{d.servers.map(s => <tr key={s.ip} className="border-t border-line"><td className="py-3">{s.name}</td><td className="text-mute">{s.ip}</td><td className="text-mute">{s.type}</td><td className="text-mute">{ago(s.lastSeen)}</td><td>{s.lastLevel ? <Badge level={s.lastLevel} /> : <span className="text-mute">No data</span>}</td></tr>)}</tbody></table></div></Card>
  </Page>);
}
