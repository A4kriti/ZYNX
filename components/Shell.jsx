'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { LayoutDashboard, ShieldAlert, Bell, Server, Database, Activity, ShieldCheck, FileText, ScrollText, Settings, LogOut } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const NAV = [['Dashboard', '/dashboard', LayoutDashboard], ['Threat Monitoring', '/threats', ShieldAlert], ['Alerts & Incidents', '/alerts', Bell],
  ['Servers & Endpoints', '/servers', Server], ['Data Sources', '/sources', Database], ['Behavioural Analysis', '/analysis', Activity],
  ['Automated Response', '/response', ShieldCheck], ['Reports & Analytics', '/reports', FileText], ['Audit Logs', '/audit', ScrollText], ['Settings', '/settings', Settings]];

export default function Shell({ children }) {
  const path = usePathname(), nav = useRef(null);
  useLayoutEffect(() => { // one entrance: sidebar items slide in on first load
    if (sessionStorage.getItem('gs_intro')) return; sessionStorage.setItem('gs_intro', '1');
    gsap.from(nav.current.children, { x: -16, opacity: 0, stagger: .05, duration: .4, ease: 'power2.out' });
  }, []);
  const logout = async () => { await fetch('/api/logout', { method: 'POST' }); location.href = '/login'; };
  return (
    <div className="min-h-screen lg:flex">
      <aside className="lg:w-64 lg:min-h-screen lg:sticky lg:top-0 lg:h-screen bg-panel border-r border-line flex flex-col shrink-0">
        <div className="p-5 border-b border-line flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accent/10">
            <ShieldCheck className="text-accent" size={20} />
          </div>
          <div>
            <div className="font-head text-lg leading-tight">Ransomware Defence</div>
            <div className="text-xs font-mono text-mute">Nepal Government Network</div>
          </div>
        </div>
        <nav ref={nav} className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {NAV.map(([l, h, I]) => { const on = path === h; return (
            <Link
              key={h}
              href={h}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm whitespace-nowrap border-l-2 transition-colors ${
                on
                  ? 'border-accent bg-accent/10 text-accent font-medium'
                  : 'border-transparent text-mute hover:text-white hover:bg-white/5'
              }`}
            >
              <I size={18} />{l}
            </Link>
          ); })}
        </nav>
        <div className="p-4 border-t border-line flex items-center justify-between text-sm">
          <span>System Administrator</span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={logout} aria-label="Sign out" className="flex h-9 w-9 items-center justify-center rounded-md text-mute hover:text-white hover:bg-white/5"><LogOut size={18} /></button>
          </div>
        </div>
      </aside>
      <main className="flex-1 p-6 lg:p-10 max-w-[1400px]">{children}</main>
    </div>
  );
}