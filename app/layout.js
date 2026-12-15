import './globals.css';
import { Bricolage_Grotesque, Public_Sans } from 'next/font/google';
const head = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-head' });
const body = Public_Sans({ subsets: ['latin'], variable: '--font-body' });
export const metadata = { title: 'GovShield Nepal – Ransomware Defence Console', robots: 'noindex,nofollow' };
export default function RootLayout({ children }) {
  return <html lang="en"><body className={`${head.variable} ${body.variable}`}>{children}</body></html>;
}
