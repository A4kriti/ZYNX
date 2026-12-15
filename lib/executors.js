// Pluggable response executors. In dry-run mode (default) nothing is touched.
// In enforce mode, wire these to your EDR / firewall / AD APIs. Keep every action REVERSIBLE.
export const executors = {
  alert_admins:   async (inc) => ({ note: 'Admin alert raised' }),
  preserve_logs:  async (inc) => ({ note: 'Forensic log snapshot requested (read-only)' }),
  raise_logging:  async (inc) => ({ note: 'Verbose logging enabled on asset' }),
  block_source:   async (inc) => ({ note: 'TODO: call firewall API to add a TIMED block rule' }),
  suspend_process:async (inc) => ({ note: 'TODO: call EDR API to suspend (not delete) process' }),
  isolate_host:   async (inc) => ({ note: 'TODO: call EDR/NAC API to quarantine host to isolation VLAN' }),
  disable_account:async (inc) => ({ note: 'TODO: call AD/IdP API to disable account (reversible)' }),
};
