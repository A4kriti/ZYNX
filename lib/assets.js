export const ASSETS = [
  {
    name: 'Government Database Server',
    ip: '192.168.1.10',
    type: 'Oracle Database',
    criticality: 'critical'
  },
  {
    name: 'Application Server',
    ip: '192.168.1.20',
    type: 'Application Server',
    criticality: 'standard'
  },
  {
    name: 'File Storage Server',
    ip: '192.168.1.30',
    type: 'File Server',
    criticality: 'standard'
  },
  {
    name: 'Network Monitoring Server',
    ip: '192.168.1.40',
    type: 'Monitoring Server',
    criticality: 'standard'
  },
];

export const SOURCES = [
  {
    id: 'sysmon',
    label: 'Windows / Sysmon Logs',
    feeds: 'Process, file and command events'
  },
  {
    id: 'oracle',
    label: 'Oracle Database Audit',
    feeds: 'Database security events'
  },
  {
    id: 'firewall',
    label: 'Firewall Logs',
    feeds: 'Network connection events'
  },
  {
    id: 'zeek',
    label: 'Zeek Network Monitoring',
    feeds: 'Network connection logs'
  },
  {
    id: 'apache',
    label: 'Apache Web Server',
    feeds: 'HTTP access and application events'
  },
  {
    id: 'modsecurity',
    label: 'ModSecurity WAF',
    feeds: 'SQL Injection security alerts'
  },
];