'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LayoutDashboard, Boxes, BarChart3, ExternalLink, Layers, Server, Bell } from 'lucide-react';

const links = [
  { href: '/', label: 'Genel Bakış', icon: LayoutDashboard },
  { href: '/pods', label: 'Pod Listesi', icon: Boxes },
  { href: '/namespaces', label: 'Namespaceler', icon: Layers },
  { href: '/nodes', label: 'Nodelar', icon: Server },
];

type AlertSummary = {
  total: number;
  criticalCount: number;
  warningCount: number;
};

export default function NavBar() {
  const pathname = usePathname();
  const [alerts, setAlerts] = useState<AlertSummary | null>(null);

  useEffect(() => {
    async function fetchAlerts() {
      try {
        const res = await fetch('/api/alerts');
        if (!res.ok) return;
        const json = await res.json();
        setAlerts({ total: json.total ?? 0, criticalCount: json.criticalCount ?? 0, warningCount: json.warningCount ?? 0 });
      } catch {}
    }
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000);
    return () => clearInterval(interval);
  }, []);

  const isAlertsPage = pathname === '/alerts';
  const alertCount = alerts?.total ?? 0;
  const hasCritical = (alerts?.criticalCount ?? 0) > 0;
  const bellColor = hasCritical ? 'text-red-600 dark:text-red-400' : alertCount > 0 ? 'text-yellow-600 dark:text-yellow-400' : 'text-zinc-700 dark:text-zinc-300';
  const badgeColor = hasCritical ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white';

  return (
    <nav className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">K8s</span>
            </div>
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-50 leading-tight">Cluster Konsolu</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-tight">Minikube</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link key={link.href} href={link.href} className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}>
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-2" />
            <Link href="/alerts" className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isAlertsPage ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : `${bellColor} hover:bg-zinc-100 dark:hover:bg-zinc-800`}`} title="Sistem uyarıları">
              <div className="relative">
                <Bell className={`w-4 h-4 ${alertCount > 0 ? 'animate-pulse' : ''}`} />
                {alertCount > 0 && (
                  <span className={`absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm ${badgeColor}`}>
                    {alertCount > 99 ? '99+' : alertCount}
                  </span>
                )}
              </div>
              Uyarılar
            </Link>
            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-2" />
            <a href="http://localhost:3001/d/adj6gdp/bitirme-projesi-cluster-genel-bakis" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors" title="Grafana dashboardları">
              <BarChart3 className="w-4 h-4" />
              Grafana
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}