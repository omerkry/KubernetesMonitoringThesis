'use client';

import { useState, useEffect } from 'react';
import { Bell, AlertTriangle, AlertCircle, Info, RefreshCw, CircleCheck, Clock, Layers, Boxes, Server, FileText, FlaskConical, Loader2 } from 'lucide-react';

type Alert = {
  id: string;
  name: string;
  rawName: string;
  severity: string;
  severityLabel: string;
  category: string;
  categoryLabel: string;
  summary: string;
  description: string;
  humanMessage: string;
  startsAt: string;
  namespace: string | null;
  pod: string | null;
  instance: string | null;
  job: string | null;
};

type AlertsData = {
  alerts: Alert[];
  total: number;
  criticalCount: number;
  warningCount: number;
  error?: string;
};

export default function AlertsPage() {
  const [data, setData] = useState<AlertsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoMessage, setDemoMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/alerts');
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

  const formatDuration = (startsAt: string) => {
    const start = new Date(startsAt).getTime();
    const seconds = Math.floor((Date.now() - start) / 1000);
    if (seconds < 60) return `${seconds} saniye önce`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} dakika önce`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} saat önce`;
    return `${Math.floor(hours / 24)} gün önce`;
  };

  async function triggerDemo() {
    if (demoLoading) return;
    setDemoLoading(true);
    setDemoMessage(null);
    try {
      const res = await fetch('/api/demo/stress', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setDemoMessage('Demo başlatıldı! ~30 saniye içinde CPU alerti tetiklenecek.');
        setTimeout(() => { setDemoMessage(null); setDemoLoading(false); }, 50000);
      } else {
        setDemoMessage('Hata: ' + (json.error || 'Bilinmeyen hata'));
        setDemoLoading(false);
      }
    } catch (err) {
      setDemoMessage('Hata: ' + (err instanceof Error ? err.message : 'Bağlantı hatası'));
      setDemoLoading(false);
    }
  }

  const getSeverityTheme = (severity: string) => {
    if (severity === 'critical') {
      return { bg: 'bg-red-50 dark:bg-red-950/30', border: 'border-red-200 dark:border-red-800', leftBar: 'bg-red-500', badgeBg: 'bg-red-100 dark:bg-red-950', badgeText: 'text-red-700 dark:text-red-300', iconColor: 'text-red-600 dark:text-red-400', icon: <AlertCircle className="w-5 h-5" /> };
    }
    if (severity === 'warning') {
      return { bg: 'bg-yellow-50 dark:bg-yellow-950/30', border: 'border-yellow-200 dark:border-yellow-800', leftBar: 'bg-yellow-500', badgeBg: 'bg-yellow-100 dark:bg-yellow-950', badgeText: 'text-yellow-700 dark:text-yellow-300', iconColor: 'text-yellow-600 dark:text-yellow-400', icon: <AlertTriangle className="w-5 h-5" /> };
    }
    return { bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-800', leftBar: 'bg-blue-500', badgeBg: 'bg-blue-100 dark:bg-blue-950', badgeText: 'text-blue-700 dark:text-blue-300', iconColor: 'text-blue-600 dark:text-blue-400', icon: <Info className="w-5 h-5" /> };
  };

  const getCategoryIcon = (category: string) => {
    if (category === 'pod') return <Boxes className="w-3.5 h-3.5" />;
    if (category === 'kaynak') return <Server className="w-3.5 h-3.5" />;
    if (category === 'izleme') return <FileText className="w-3.5 h-3.5" />;
    return <Layers className="w-3.5 h-3.5" />;
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Sistem Uyarıları</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">Cluster&apos;ınızda dikkat gerektiren tüm aktif uyarılar. Sorun çözüldüğünde uyarı otomatik kalkar.</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            <RefreshCw className="w-4 h-4" />
            <span>Son güncelleme: {formatLastUpdate()}</span>
          </div>
        </header>

        <div className="mb-6 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center flex-shrink-0">
                <FlaskConical className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-100">Demo Modu — Yapay Alert Tetikle</h3>
                <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1 leading-relaxed">Sisteme 45 saniye boyunca yapay CPU yükü ekler. Yüksek CPU alerti tetiklenir, tüm sayfalardaki CPU göstergeleri yükselir. Sunum için tasarlanmıştır.</p>
              </div>
            </div>
            <button onClick={triggerDemo} disabled={demoLoading} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors shadow-sm flex-shrink-0">
              {demoLoading ? (<><Loader2 className="w-4 h-4 animate-spin" />Çalışıyor...</>) : (<><FlaskConical className="w-4 h-4" />Demo Başlat</>)}
            </button>
          </div>
          {demoMessage && (
            <div className="mt-4 p-3 rounded-lg bg-white/60 dark:bg-zinc-900/60 border border-indigo-200 dark:border-indigo-800">
              <p className="text-xs text-indigo-900 dark:text-indigo-100">{demoMessage}</p>
            </div>
          )}
        </div>

        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-900 dark:text-blue-100 leading-relaxed"><strong>Uyarı sistemi nedir?</strong> Cluster otomatik olarak izlenir; CPU çok yükselirse, bir pod çökerse veya bir izleme noktası yanıt vermezse sistem burada size haber verir.</p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-4">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">Veri alınamadı: {error}</p>
          </div>
        )}

        {data && (
          <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 mb-2"><Bell className="w-4 h-4 text-zinc-600 dark:text-zinc-400" /><p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Toplam Uyarı</p></div>
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{data.total}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">aktif durumda</p>
            </div>
            <div className="bg-red-50 dark:bg-red-950/30 rounded-xl p-5 border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-2 mb-2"><AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" /><p className="text-xs text-red-700 dark:text-red-300 uppercase tracking-wider">Kritik</p></div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">{data.criticalCount}</p>
              <p className="text-xs text-red-700 dark:text-red-300 mt-1">acil müdahale gerek</p>
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-950/30 rounded-xl p-5 border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" /><p className="text-xs text-yellow-700 dark:text-yellow-300 uppercase tracking-wider">Uyarı</p></div>
              <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{data.warningCount}</p>
              <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">izlenmeli</p>
            </div>
          </div>
        )}

        {data && data.alerts.length === 0 && (
          <div className="bg-green-50 dark:bg-green-950/30 rounded-xl border border-green-200 dark:border-green-800 p-8 text-center">
            <CircleCheck className="w-12 h-12 text-green-600 dark:text-green-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-green-900 dark:text-green-100 mb-1">Her şey yolunda!</h3>
            <p className="text-sm text-green-700 dark:text-green-300">Şu an aktif uyarı yok.</p>
          </div>
        )}

        {data && data.alerts.length > 0 && (
          <div className="space-y-3">
            {data.alerts.map((alert) => {
              const theme = getSeverityTheme(alert.severity);
              return (
                <div key={alert.id} className={`relative overflow-hidden rounded-xl border ${theme.bg} ${theme.border} p-5`}>
                  <div className={`absolute top-0 bottom-0 left-0 w-1 ${theme.leftBar}`} />
                  <div className="pl-3">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className={theme.iconColor}>{theme.icon}</div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mb-1">{alert.name}</h3>
                          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{alert.humanMessage || alert.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${theme.badgeBg} ${theme.badgeText}`}>{alert.severityLabel}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">{getCategoryIcon(alert.category)}{alert.categoryLabel}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-700 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                      <div className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /><span>{formatDuration(alert.startsAt)}</span></div>
                      {alert.namespace && (<div className="inline-flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /><span>Bölüm: <span className="font-mono">{alert.namespace}</span></span></div>)}
                      {alert.pod && (<div className="inline-flex items-center gap-1.5"><Boxes className="w-3.5 h-3.5" /><span>Pod: <span className="font-mono">{alert.pod}</span></span></div>)}
                      {alert.instance && (<div className="inline-flex items-center gap-1.5"><Server className="w-3.5 h-3.5" /><span>Sunucu: <span className="font-mono">{alert.instance}</span></span></div>)}
                      {alert.job && (<div className="inline-flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" /><span>Hedef: <span className="font-mono">{alert.job}</span></span></div>)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}