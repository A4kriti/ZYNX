'use client';
import { Card, Page, useSummary } from '../../../components/ui';
export default function SettingsPage() {
  const [d] = useSummary(); if (!d) return null;
  return (<Page title="Settings" sub="Configuration is set through environment variables on the server.">
    <Card><dl className="text-sm space-y-2"><div className="flex justify-between"><dt className="text-mute">Response mode (RESPONSE_MODE)</dt><dd>{d.mode}</dd></div><div className="flex justify-between"><dt className="text-mute">Session length</dt><dd>30 minutes</dd></div><div className="flex justify-between"><dt className="text-mute">Allowed admin IPs</dt><dd>ADMIN_ALLOWED_IPS</dd></div></dl></Card>
  </Page>);
}
