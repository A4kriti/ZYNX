// Defensive detectors. They only INSPECT supplied samples/telemetry; nothing here executes or generates exploits.
const clamp = (n) => Math.max(0, Math.min(1, n));
const fuse = (ws) => clamp(1 - ws.reduce((p, w) => p * (1 - w), 1));
const norm = (s) => { let x = String(s || ''); try { x = decodeURIComponent(x); } catch {} return x.replace(/\/\*.*?\*\//g, ' ').replace(/\s+/g, ' '); };
const run = (rules, s) => rules.filter(r => r.re.test(s)).map(r => ({ id: r.id, w: r.w, note: r.note }));
const out = (key, label, hits) => ({ key, label, score: +fuse(hits.map(h => h.w)).toFixed(2), hits });

export const entropy = (s) => {
  if (!s) return 0; const m = {}; for (const c of s) m[c] = (m[c] || 0) + 1;
  return -Object.values(m).reduce((a, n) => a + (n / s.length) * Math.log2(n / s.length), 0);
};

/* 1. SQL injection */
const SQLI = [
  { id: 'tautology', w: .9, note: 'Boolean tautology (e.g. OR 1=1)', re: /['"]?\s*\b(or|and)\b\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?/i },
  { id: 'union', w: .95, note: 'UNION-based data extraction', re: /union\s+(all\s+)?select/i },
  { id: 'stacked', w: .95, note: 'Stacked destructive statement', re: /;\s*(drop|alter|truncate|delete|insert|update|exec)\b/i },
  { id: 'comment', w: .5, note: 'Comment used to truncate query', re: /'\s*(--|#)|--\s*$/ },
  { id: 'time', w: .85, note: 'Time-based blind probe', re: /\b(sleep|benchmark|pg_sleep|waitfor\s+delay)\b/i },
  { id: 'schema', w: .8, note: 'Schema enumeration', re: /information_schema|sysobjects|pg_catalog/i },
  { id: 'primitive', w: .95, note: 'Command/file primitive', re: /xp_cmdshell|into\s+(out|dump)file|load_file\s*\(/i },
];
export const detectSQLi = (t) => out('sqli', 'SQL injection', run(SQLI, norm(t)));

/* 2. Buffer overflow indicators (input-side heuristics) */
export function detectOverflow(t) {
  const s = String(t || ''), hits = [];
  if (s.length > 4096) hits.push({ id: 'oversize', w: .6, note: `Input length ${s.length} exceeds 4096` });
  if (/(.)\1{255,}/s.test(s)) hits.push({ id: 'run', w: .7, note: '256+ repeated characters (padding)' });
  if (/(\\x90|%90|\u0090){16,}/i.test(s)) hits.push({ id: 'nop', w: .9, note: 'NOP-sled pattern' });
  if ((s.match(/%n/g) || []).length >= 2 || (s.match(/%(08)?x/gi) || []).length >= 4) hits.push({ id: 'fmt', w: .85, note: 'Format-string specifiers' });
  if (/(\\x[0-9a-f]{2}){24,}/i.test(s)) hits.push({ id: 'hex', w: .75, note: 'Long raw-byte sequence' });
  return out('overflow', 'Buffer overflow', hits);
}

/* 3. Phishing (URL + message) */
const SHORT = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'rb.gy'];
const BADTLD = /\.(zip|xyz|top|click|work|support|gq|tk|ml|cf)$/i;
export function detectPhishing(url, msg) {
  const hits = [];
  if (url) {
    try {
      const u = new URL(/^\w+:\/\//.test(url) ? url : 'http://' + url), h = u.hostname.toLowerCase();
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) hits.push({ id: 'ip', w: .7, note: 'IP address used as host' });
      if (h.includes('xn--')) hits.push({ id: 'puny', w: .7, note: 'Punycode (homograph) domain' });
      if (u.username || url.includes('@')) hits.push({ id: 'at', w: .6, note: 'Credentials/@ trick in URL' });
      if (h.split('.').length > 4) hits.push({ id: 'sub', w: .4, note: 'Excessive subdomains' });
      if (/gov[-.]?np|nepal[-.]?gov/i.test(h) && !/\.gov\.np$/.test(h)) hits.push({ id: 'lookalike', w: .9, note: 'Imitates gov.np but is not a gov.np domain' });
      if (SHORT.includes(h)) hits.push({ id: 'short', w: .5, note: 'URL shortener hides destination' });
      if (BADTLD.test(h)) hits.push({ id: 'tld', w: .4, note: 'High-abuse TLD' });
      if (u.protocol === 'http:') hits.push({ id: 'http', w: .2, note: 'No TLS' });
    } catch { hits.push({ id: 'malformed', w: .4, note: 'Malformed URL' }); }
  }
  const m = norm(msg).toLowerCase();
  if (/(verify|confirm|update|reset).{0,30}(account|password|login|credentials)|your (account|mailbox) (will be|has been) (suspended|locked)/.test(m)) hits.push({ id: 'cred', w: .7, note: 'Credential-verification lure' });
  if (/\b(click (here|below)|open the attachment|enable (macros|content))\b/.test(m)) hits.push({ id: 'cta', w: .45, note: 'Click/attachment call to action' });
  return out('phishing', 'Phishing', hits);
}

/* 4. Weak passwords (password is never stored or echoed) */
const COMMON = ['password', 'admin', '123456', 'qwerty', 'letmein', 'welcome', 'nepal', 'kathmandu', 'namaste', 'gov', 'iloveyou', 'abc123', 'changeme'];
export function checkPassword(pw) {
  const p = String(pw || ''); if (!p) return out('password', 'Weak password', []);
  const hits = [], l = p.toLowerCase();
  const pool = (/[a-z]/.test(p) ? 26 : 0) + (/[A-Z]/.test(p) ? 26 : 0) + (/\d/.test(p) ? 10 : 0) + (/[^\w]/.test(p) ? 32 : 0);
  const bits = p.length * Math.log2(pool || 1);
  if (p.length < 12) hits.push({ id: 'short', w: .6, note: `Only ${p.length} characters (min 12)` });
  if (COMMON.some(c => l.includes(c))) hits.push({ id: 'common', w: .9, note: 'Contains a common/guessable word' });
  if (/(.)\1{3,}|0123|1234|2345|abcd|qwer/.test(l)) hits.push({ id: 'seq', w: .6, note: 'Sequence or repetition' });
  if (/(19|20)\d{2}/.test(p)) hits.push({ id: 'year', w: .3, note: 'Contains a year' });
  if (pool && bits < 50) hits.push({ id: 'entropy', w: .5, note: `Estimated strength ${bits.toFixed(0)} bits (<50)` });
  return out('password', 'Weak password', hits);
}

/* 5. Social engineering (pretexting) */
const SE = {
  authority: /\b(minister|secretary|director|ceo|chief|it (department|helpdesk)|ministry|commissioner|police)\b/i,
  urgency: /\b(urgent|immediately|right now|asap|within (an? |\d+ )?(hour|minute)s?|before (noon|end of day))\b/i,
  secrecy: /\b(confidential|do not (tell|inform|share)|don't tell|keep this (secret|between us))\b/i,
  request: /\b(otp|one[- ]time|password|passcode|gift card|wire|transfer|esewa|khalti|bank (detail|account)|remote access|anydesk|teamviewer)\b/i,
  pretext: /\b(new (number|phone)|lost my phone|travell?ing|in a meeting|cannot call)\b/i,
};
export function detectSocial(msg) {
  const m = norm(msg), cues = Object.entries(SE).filter(([, re]) => re.test(m)).map(([k]) => k);
  const n = cues.length, hasAsk = cues.includes('request');
  const score = n === 0 ? 0 : clamp([.15, .3, .55, .8, .95, .97][n] * (hasAsk || n < 2 ? 1 : .75));
  return { key: 'social', label: 'Social engineering', score: +score.toFixed(2), hits: cues.map(c => ({ id: c, w: score, note: `Cue: ${c}` })) };
}

/* 6. Accidental data disclosure (findings are masked, never echoed in full) */
const mask = (s) => s.length <= 4 ? '****' : s.slice(0, 2) + '*'.repeat(Math.min(s.length - 4, 12)) + s.slice(-2);
const PII = [
  { id: 'private_key', w: .98, note: 'Private key block', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { id: 'aws', w: .95, note: 'Cloud access key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: 'secret', w: .9, note: 'Inline secret/password', re: /\b(password|passwd|pwd|secret|api[_-]?key|token)\s*[:=]\s*\S{4,}/gi },
  { id: 'nid', w: .8, note: 'Citizenship / NID-like number', re: /\b\d{2}-\d{2}-\d{2}-\d{4,5}\b/g },
  { id: 'phone', w: .45, note: 'Nepal mobile number', re: /\b(?:\+977[- ]?)?9[78]\d{8}\b/g },
  { id: 'pan', w: .55, note: 'PAN-like 9-digit number', re: /\bPAN\D{0,10}\d{9}\b/gi },
  { id: 'email', w: .25, note: 'Email address', re: /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g },
  { id: 'card', w: .85, note: 'Payment card number', re: /\b(?:\d[ -]?){15}\d\b/g },
];
export function detectDisclosure(text) {
  const s = String(text || ''), hits = [];
  for (const r of PII) { const m = s.match(r.re); if (m) hits.push({ id: r.id, w: Math.min(.99, r.w + .05 * (m.length - 1)), note: `${r.note} ×${m.length} (e.g. ${mask(m[0])})` }); }
  return out('disclosure', 'Accidental data disclosure', hits);
}

/* Ransomware behavioural analysis over multi-source telemetry (file, process, command, network) */
const RANSOM_EXT = /\.(locked|encrypted|crypt|crypted|enc|lockbit|ryk|conti|blackcat|wncry|zepto)$/i;
export function analyzeBehavior(events = []) {
  const ev = events.slice(0, 5000), hits = [];
  const ren = ev.filter(e => e.type === 'file_rename');
  if (ren.length > 1) {
    const ts = ren.map(e => e.t), span = Math.max(1, (Math.max(...ts) - Math.min(...ts)) / 1000), rate = ren.length / span;
    if (rate >= 20) hits.push({ id: 'mass_rename', w: .8, note: `${rate.toFixed(0)} file renames/second` });
    else if (rate >= 8) hits.push({ id: 'rename_burst', w: .5, note: `${rate.toFixed(0)} file renames/second` });
    const ext = ren.filter(e => RANSOM_EXT.test(e.path || '')).length;
    if (ext >= 5) hits.push({ id: 'ransom_ext', w: .9, note: `${ext} files given known ransomware extensions` });
  }
  const wr = ev.filter(e => e.type === 'file_write' && typeof e.entropy === 'number');
  if (wr.length >= 10 && wr.filter(e => e.entropy > 7.5).length / wr.length > .7) hits.push({ id: 'entropy', w: .8, note: 'Most writes are high-entropy (encrypted-looking)' });
  if (ev.some(e => /vssadmin\s+delete\s+shadows|wbadmin\s+delete|bcdedit.*recoveryenabled\s+no|wmic\s+shadowcopy\s+delete/i.test(e.cmd || ''))) hits.push({ id: 'backup_kill', w: .95, note: 'Shadow-copy / backup deletion command' });
  const notes = new Set(ev.filter(e => e.type === 'file_create' && /(readme|decrypt|restore|how[_-]?to).*\.(txt|html|hta)$/i.test(e.path || '')).map(e => (e.path || '').replace(/[^\\/]*$/, '')));
  if (notes.size >= 5) hits.push({ id: 'ransom_note', w: .9, note: `Ransom-note-like file dropped in ${notes.size} folders` });
  if (ev.some(e => /^(winword|excel|outlook|acrord32)/i.test(e.parent || '') && /^(powershell|cmd|wscript|mshta)/i.test(e.proc || ''))) hits.push({ id: 'office_shell', w: .7, note: 'Office/mail app spawned a shell' });
  const smb = new Set(ev.filter(e => e.type === 'net' && e.port === 445).map(e => e.host));
  if (smb.size >= 10) hits.push({ id: 'smb_sweep', w: .75, note: `SMB connections to ${smb.size} hosts (lateral movement)` });
  return out('behavior', 'Ransomware behaviour', hits);
}
