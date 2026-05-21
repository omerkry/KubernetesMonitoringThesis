'use client';

import { useState, useEffect } from 'react';
import { Server, Cpu, MemoryStick, Boxes, RefreshCw, CircleCheck, Info, HardDrive } from 'lucide-react';

type NodeData = {
  name: string;
  cpuCores: number;
  ramTotalBytes: number;
  cpuUsage: number;
  ramUsage: number;
  podCount: number;
};

type NodesData = {
  nodes: NodeData[];
  total: number;
};

export default function NodesPage() {
  const [data, setData] = useState<NodesData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/nodes');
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

  const formatLastUpdate = () => {
    if (!lastUpdate) return '—';
    const seconds = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);
    if (seconds < 5) return 'şimdi';
    if (seconds < 60) return `${seconds} saniye önce`;
    return `${Math.floor(seconds / 60)} dakika önce`;
  };

  const formatBytes = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(1)} GB`;
  };

  const usageColor = (pct: number) => {
    if (pct < 50) return 'from-green-500 to-emerald-500';
    if (pct < 80) return 'from-yellow-500 to-orange-500';
    return 'from-orange-500 to-red-500';
  };

  // Yük seviyesine göre kullanıcı dostu yorum
  const usageLabel = (pct: number) => {
    if (pct < 30) return { text: 'Çok düşük yük', color: 'text-green-600 dark:text-green-400' };
    if (pct < 50) return { text: 'Düşük yük, sistem rahat', color: 'text-green-600 dark:text-green-400' };
    if (pct < 70) return { text: 'Orta yük, normal seviye', color: 'text-yellow-600 dark:text-yellow-400' };
    if (pct < 85) return { text: 'Yüksek yük, dikkat', color: 'text-orange-600 dark:text-orange-400' };
    return { text: 'Çok yüksek yük, kritik', color: 'text-red-600 dark:text-red-400' };
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Sunucular (Node)</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Sistemi oluşturan fiziksel veya sanal sunucular. Her sunucu üzerinde podlar (uygulama birimleri) çalışır.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            <RefreshCw className="w-4 h-4" />
            <span>Son güncelleme: {formatLastUpdate()}</span>
          </div>
        </header>

        {/* Açıklama kutusu — bilmeyen için */}
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-900 dark:text-blue-100 leading-relaxed">
            <strong>Node nedir?</strong> Node, Kubernetes sisteminizin altyapısını oluşturan bir sunucudur (fiziksel
            bilgisayar veya sanal makine olabilir). Tüm podlarınız bu sunucular üzerinde çalışır. Bu sayfada her
            sunucunun donanım kapasitesini ve anlık kullanım durumunu görebilirsiniz.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-4">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">Veri alınamadı: {error}</p>
          </div>
        )}

        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          {data ? `${data.total} sunucu bulundu` : 'Yükleniyor...'}
        </p>

        <div className="space-y-6">
          {!data && (
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
              <div className="skeleton h-8 w-64 mb-4" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i}>
                    <div className="skeleton h-4 w-20 mb-2" />
                    <div className="skeleton h-8 w-24" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {data && data.nodes.map((node) => {
            const cpuStatus = usageLabel(node.cpuUsage);
            const ramStatus = usageLabel(node.ramUsage);
            return (
              <div
                key={node.name}
                className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden"
              >
                {/* Üst kısım — sunucu kimliği + durum */}
                <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-sm">
                      <Server className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Sunucu Adı</p>
                      <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">{node.name}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
                    <CircleCheck className="w-4 h-4" />
                    Hazır
                  </span>
                </div>

                {/* Donanım Kapasitesi başlığı */}
                <div className="px-6 pt-5 pb-2">
                  <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                    <HardDrive className="w-3.5 h-3.5" />
                    Donanım Kapasitesi
                  </h3>
                </div>

                {/* Metrik kutucukları */}
                <div className="px-6 pb-5 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* CPU Çekirdek */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-2">
                      <Cpu className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">CPU</p>
                    </div>
                    <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{node.cpuCores}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">çekirdek (işlemci)</p>
                  </div>

                  {/* RAM */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-2">
                      <MemoryStick className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">RAM</p>
                    </div>
                    <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{formatBytes(node.ramTotalBytes)}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">toplam bellek</p>
                  </div>

                  {/* Pod Sayısı */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-2">
                      <Boxes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Pod</p>
                    </div>
                    <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{node.podCount}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">çalışan uygulama</p>
                  </div>

                  {/* Durum */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-2">
                      <CircleCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Durum</p>
                    </div>
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">Aktif</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">izleme açık</p>
                  </div>
                </div>

                {/* Kullanım başlığı */}
                <div className="px-6 pt-3 pb-2 border-t border-zinc-200 dark:border-zinc-800">
                  <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Anlık Kullanım
                  </h3>
                </div>

                {/* Kullanım çubukları */}
                <div className="px-6 pb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* CPU Kullanımı */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/30 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">CPU Kullanımı</p>
                      </div>
                      <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">%{node.cpuUsage}</p>
                    </div>
                    <div className="h-2 w-full bg-white dark:bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${usageColor(node.cpuUsage)} transition-all duration-500`}
                        style={{ width: `${Math.min(node.cpuUsage, 100)}%` }}
                      />
                    </div>
                    <p className={`mt-2 text-xs font-medium ${cpuStatus.color}`}>
                      {cpuStatus.text}
                    </p>
                  </div>

                  {/* RAM Kullanımı */}
                  <div className="bg-zinc-50 dark:bg-zinc-800/30 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MemoryStick className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">RAM Kullanımı</p>
                      </div>
                      <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">%{node.ramUsage}</p>
                    </div>
                    <div className="h-2 w-full bg-white dark:bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${usageColor(node.ramUsage)} transition-all duration-500`}
                        style={{ width: `${Math.min(node.ramUsage, 100)}%` }}
                      />
                    </div>
                    <p className={`mt-2 text-xs font-medium ${ramStatus.color}`}>
                      {ramStatus.text}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}