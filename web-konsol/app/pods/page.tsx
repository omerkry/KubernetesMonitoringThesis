'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, CircleCheck, CircleAlert, CircleX, Circle, Boxes } from 'lucide-react';

type Pod = {
  name: string;
  namespace: string;
  node: string;
  phase: string;
};

type PodsData = {
  pods: Pod[];
  total: number;
};

export default function PodsPage() {
  const [data, setData] = useState<PodsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState('all');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/pods');
        if (!res.ok) throw new Error(`API hatası: ${res.status}`);
        const json = await res.json();
        setData(json);
        setLastUpdate(new Date());
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredPods = data?.pods.filter((pod) => {
    const matchesSearch = pod.name.toLowerCase().includes(search.toLowerCase());
    const matchesNamespace = namespaceFilter === 'all' || pod.namespace === namespaceFilter;
    return matchesSearch && matchesNamespace;
  }) ?? [];

  const namespaces = data ? Array.from(new Set(data.pods.map((p) => p.namespace))).sort() : [];

  // Pod faz sayıları — özet kutu için
  const runningCount = data?.pods.filter((p) => p.phase === 'Running').length ?? 0;
  const pendingCount = data?.pods.filter((p) => p.phase === 'Pending').length ?? 0;
  const failedCount = data?.pods.filter((p) => p.phase === 'Failed').length ?? 0;

  // Pod durumunu Türkçeleştir — bilmeyen için
  const translatePhase = (phase: string) => {
    const map: Record<string, string> = {
      Running: 'Çalışıyor',
      Pending: 'Başlatılıyor',
      Failed: 'Başarısız',
      Succeeded: 'Tamamlandı',
      Unknown: 'Bilinmiyor',
    };
    return map[phase] ?? phase;
  };

  const namespaceColor = (ns: string) => {
    if (ns === 'default') return 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300';
    if (ns === 'kube-system') return 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';
    if (ns === 'monitoring') return 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300';
    return 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300';
  };

  const PhaseBadge = ({ phase }: { phase: string }) => {
    const styles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      Running: { bg: 'bg-green-100 dark:bg-green-950', text: 'text-green-700 dark:text-green-300', icon: <CircleCheck className="w-3.5 h-3.5" /> },
      Pending: { bg: 'bg-yellow-100 dark:bg-yellow-950', text: 'text-yellow-700 dark:text-yellow-300', icon: <CircleAlert className="w-3.5 h-3.5" /> },
      Failed: { bg: 'bg-red-100 dark:bg-red-950', text: 'text-red-700 dark:text-red-300', icon: <CircleX className="w-3.5 h-3.5" /> },
      Succeeded: { bg: 'bg-blue-100 dark:bg-blue-950', text: 'text-blue-700 dark:text-blue-300', icon: <CircleCheck className="w-3.5 h-3.5" /> },
    };
    const style = styles[phase] ?? { bg: 'bg-zinc-100 dark:bg-zinc-800', text: 'text-zinc-700 dark:text-zinc-300', icon: <Circle className="w-3.5 h-3.5" /> };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
        {style.icon}
        {translatePhase(phase)}
      </span>
    );
  };

  const formatLastUpdate = () => {
    if (!lastUpdate) return '—';
    const seconds = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);
    if (seconds < 5) return 'şimdi';
    if (seconds < 60) return `${seconds} saniye önce`;
    return `${Math.floor(seconds / 60)} dakika önce`;
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Pod Listesi</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Sistemde çalışan tüm pod (uygulama birimi) listesi. Her satır bir uygulama bileşenini temsil eder.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            <RefreshCw className="w-4 h-4" />
            <span>Son güncelleme: {formatLastUpdate()}</span>
          </div>
        </header>

        {/* ÖZET KUTU — Pod fazlarının toplu durumu */}
        {data && (
          <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 mb-1">
                <Boxes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Toplam</p>
              </div>
              <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{data.total}</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 mb-1">
                <CircleCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Çalışıyor</p>
              </div>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{runningCount}</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 mb-1">
                <CircleAlert className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Bekliyor</p>
              </div>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{pendingCount}</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 mb-1">
                <CircleX className="w-4 h-4 text-red-600 dark:text-red-400" />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Başarısız</p>
              </div>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{failedCount}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-4">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">Veri alınamadı: {error}</p>
          </div>
        )}

        <div className="mb-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Pod adıyla ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <select
              value={namespaceFilter}
              onChange={(e) => setNamespaceFilter(e.target.value)}
              className="pl-10 pr-8 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            >
              <option value="all">Tüm bölümler</option>
              {namespaces.map((ns) => (
                <option key={ns} value={ns}>{ns}</option>
              ))}
            </select>
          </div>
        </div>

        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          {data ? `${filteredPods.length} pod gösteriliyor (toplam ${data.total})` : 'Yükleniyor...'}
        </p>

        <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Pod Adı</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Bölüm (Namespace)</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Sunucu (Node)</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {!data && [...Array(6)].map((_, i) => (
                <tr key={i}>
                  <td className="px-6 py-3"><div className="skeleton h-4 w-64" /></td>
                  <td className="px-6 py-3"><div className="skeleton h-5 w-20" /></td>
                  <td className="px-6 py-3"><div className="skeleton h-4 w-24" /></td>
                  <td className="px-6 py-3"><div className="skeleton h-5 w-20" /></td>
                </tr>
              ))}
              {data && filteredPods.map((pod) => (
                <tr key={`${pod.namespace}/${pod.name}`} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-3 text-sm font-mono text-zinc-900 dark:text-zinc-50">{pod.name}</td>
                  <td className="px-6 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium ${namespaceColor(pod.namespace)}`}>{pod.namespace}</span>
                  </td>
                  <td className="px-6 py-3 text-sm text-zinc-600 dark:text-zinc-400">{pod.node}</td>
                  <td className="px-6 py-3"><PhaseBadge phase={pod.phase} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {data && filteredPods.length === 0 && (
            <div className="p-8 text-center text-zinc-500 dark:text-zinc-400">Aramayla eşleşen pod bulunamadı.</div>
          )}
        </div>
      </div>
    </div>
  );
}