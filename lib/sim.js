// Synthetic, harmless telemetry that LOOKS like ransomware behaviour, for testing the detectors only.
export function simulateTelemetry() {
  const ev = []; let t = 0;
  ev.push({ type: 'proc', t, parent: 'WINWORD.EXE', proc: 'powershell.exe' });
  ev.push({ type: 'cmd', t: t += 200, cmd: 'vssadmin delete shadows /all /quiet' });
  for (let i = 0; i < 120; i++) {
    t += 25;
    ev.push({ type: 'file_rename', t, path: `D:\\docs\\f${i}.docx.locked` });
    ev.push({ type: 'file_write', t, entropy: 7.9 });
    if (i % 12 === 0) ev.push({ type: 'file_create', t, path: `D:\\dept${i}\\README_DECRYPT.txt` });
  }
  for (let h = 0; h < 14; h++) ev.push({ type: 'net', t: t + h * 50, port: 445, host: `10.0.4.${h + 10}` });
  return ev;
}
export const SAMPLE = {
  text: "name=' OR '1'='1' -- &id=1 UNION SELECT username,password FROM users; NID 27-01-73-04321 phone 9841234567 api_key=sk_live_9f8e7d6c " + 'A'.repeat(300) + '%n%n%x%x%x%x',
  url: 'http://moha-gov-np.support/verify', password: 'Nepal2024',
  message: 'URGENT from the Secretary: this is confidential, do not tell anyone. Send me your password and the OTP right now, I am travelling and on a new number.',
};
