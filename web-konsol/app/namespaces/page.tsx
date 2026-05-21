'use client';

import { useState, useEffect } from 'react';
import { Layers, RefreshCw, CircleCheck, CircleAlert, X, Server, Boxes, Info } from 'lucide-react';

type Pod = {
  name: string;
  node: string;
};

type Namespace = {
  name: string;
  totalPods: number;
  runningPods: number;
  pods: Pod[];
};

type NamespacesData = {
  namespaces: Namespace[];
  total: number;
};

export default function NamespacesPage() {
  const [data, setData] = useState<NamespacesData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [selectedNs, setSelectedNs] = useState<Namespace | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/namespaces');
        if (!res.ok) throw new Error(`API hatası: ${res.status}`);
        const json = await res.json();
        setData(json);
        setLastUpdate(new Date());
        setError(null);

        // Seçili namespace açıksa güncelle
        if (selectedNs) {
          const updated = json.namespaces.find((n: Namespace) => n.name === selectedNs.name);
          if (updated) setSelectedNs(updated);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatLastUpdate = () => {
    if (!lastUpdate) return '—';
    const seconds = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);
    if (seconds < 5) return 'şimdi';
    if (seconds < 60) return `${seconds} saniye önce`;
    return `${Math.floor(seconds / 60)} dakika önce`;
  };

  // Namespace açıklamaları — bilmeyen için
  const namespaceDescription = (ns: string) => {
    if (ns === 'default') return 'Genel kullanıcı uygulamalarının çalıştığı varsayılan bölüm.';
    if (ns === 'kube-system') return 'Kubernetes\'in kendi çekirdek bileşenleri (DNS, scheduler, API server vb.).';
    if (ns === 'monitoring') return 'İzleme servisleri (Prometheus, Grafana, alert sistemi).';
    return 'Özel olarak yaratılmış bölüm.';
  };

  const namespaceTheme = (ns: string) => {
    if (ns === 'default') return { bar: 'bg-blue-500', iconBg: 'bg-blue-100 dark:bg-blue-950', iconColor: 'text-blue-600 dark:text-blue-400' };
    if (ns === 'kube-system') return { bar: 'bg-zinc-500', iconBg: 'bg-zinc-100 dark:bg-zinc-800', iconColor: 'text-zinc-600 dark:text-zinc-400' };
    if (ns === 'monitoring') return { bar: 'bg-purple-500', iconBg: 'bg-purple-100 dark:bg-purple-950', iconColor: 'text-purple-600 dark:text-purple-400' };
    return { bar: 'bg-amber-500', iconBg: 'bg-amber-100 dark:bg-amber-950', iconColor: 'text-amber-600 dark:text-amber-400' };
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Bölümler (Namespace)</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Kubernetes sistemi, podları mantıksal &quot;bölümler&quot; içinde gruplandırır. Detay için karta tıklayın.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            <RefreshCw className="w-4 h-4" />
            <span>Son güncelleme: {formatLastUpdate()}</span>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-4">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">Veri alınamadı: {error}</p>
          </div>
        )}

        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          {data ? `${data.total} bölüm bulundu` : 'Yükleniyor...'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!data && [...Array(3)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
              <div className="skeleton h-6 w-32 mb-4" />
              <div className="skeleton h-12 w-20 mb-2" />
              <div className="skeleton h-4 w-40" />
            </div>
          ))}
          {data && data.namespaces.map((ns) => {
            const theme = namespaceTheme(ns.name);
            const healthy = ns.totalPods > 0 && ns.runningPods === ns.totalPods;
            const healthPct = ns.totalPods > 0 ? Math.round((ns.runningPods / ns.totalPods) * 100) : 0;
            return (
              <button
                key={ns.name}
                onClick={() => setSelectedNs(ns)}
                className="group relative overflow-hidden bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 hover:shadow-lg hover:-translate-y-1 transition-all text-left cursor-pointer"
              >
                <div className={`absolute top-0 left-0 right-0 h-1 ${theme.bar}`} />

                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-lg ${theme.iconBg} flex items-center justify-center`}>
                    <Layers className={`w-5 h-5 ${theme.iconColor}`} />
                  </div>
                  {healthy ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
                      <CircleCheck className="w-3 h-3" />
                      Sağlıklı
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300">
                      <CircleAlert className="w-3 h-3" />
                      Dikkat
                    </span>
                  )}
                </div>

                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1">Bölüm Adı</p>
                <p className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-50 mb-2">{ns.name}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 leading-relaxed min-h-[2.5rem]">
                  {namespaceDescription(ns.name)}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Toplam Pod</p>
                    <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{ns.totalPods}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Çalışan</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{ns.runningPods}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all"
                      style={{ width: `${healthPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                    {ns.totalPods > 0 ? `%${healthPct} sağlıklı` : 'Pod yok'}
                  </p>
                </div>

                <p className="mt-4 text-xs text-blue-600 dark:text-blue-400 font-medium group-hover:underline">
                  Detayları gör →
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* DETAY PANELİ — yan slide-in */}
      {selectedNs && (
        <>
          {/* Arka plan örtüsü */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setSelectedNs(null)}
          />

          {/* Panel */}
          <div className="fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-white dark:bg-zinc-900 shadow-2xl z-50 overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 p-6 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl ${namespaceTheme(selectedNs.name).iconBg} flex items-center justify-center`}>
                  <Layers className={`w-6 h-6 ${namespaceTheme(selectedNs.name).iconColor}`} />
                </div>
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Bölüm Detayı</p>
                  <h2 className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-50">{selectedNs.name}</h2>
                </div>
              </div>
              <button
                onClick={() => setSelectedNs(null)}
                className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                aria-label="Kapat"
              >
                <X className="w-5 h-5 text-zinc-500 dark:text-zinc-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Açıklama */}
              <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-900 dark:text-blue-100 leading-relaxed">
                  {namespaceDescription(selectedNs.name)}
                </p>
              </div>

              {/* Özet metrikler */}
              <div>
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 uppercase tracking-wider">Özet</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-1">
                      <Boxes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Toplam</p>
                    </div>
                    <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{selectedNs.totalPods}</p>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-1">
                      <CircleCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Çalışan</p>
                    </div>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{selectedNs.runningPods}</p>
                  </div>
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-center gap-2 mb-1">
                      <CircleAlert className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Sorunlu</p>
                    </div>
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                      {selectedNs.totalPods - selectedNs.runningPods}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sağlık çubuğu */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Sağlık Oranı</h3>
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    %{selectedNs.totalPods > 0 ? Math.round((selectedNs.runningPods / selectedNs.totalPods) * 100) : 0}
                  </p>
                </div>
                <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
                    style={{
                      width: selectedNs.totalPods > 0
                        ? `${(selectedNs.runningPods / selectedNs.totalPods) * 100}%`
                        : '0%',
                    }}
                  />
                </div>
              </div>

              {/* Pod listesi */}
              <div>
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 uppercase tracking-wider">
                  Bu Bölümdeki Podlar ({selectedNs.pods.length})
                </h3>
                <div className="space-y-2">
                  {selectedNs.pods.length === 0 ? (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 italic text-center py-8">
                      Bu bölümde henüz pod yok.
                    </p>
                  ) : (
                    selectedNs.pods.map((pod) => (
                      <div
                        key={pod.name}
                        className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <CircleCheck className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                          <p className="text-sm font-mono text-zinc-900 dark:text-zinc-50 truncate">
                            {pod.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 flex-shrink-0 ml-3">
                          <Server className="w-3 h-3" />
                          {pod.node}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}