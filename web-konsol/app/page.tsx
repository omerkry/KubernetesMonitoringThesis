'use client';

import { useState, useEffect } from 'react';
import { Boxes, Cpu, MemoryStick, Activity, RefreshCw, CircleCheck, CircleAlert, CircleX } from 'lucide-react';
import TrendChart from './components/TrendChart';
import BoxPlotChart from './components/BoxPlotChart';
import HealthScoreCard from './components/HealthScoreCard';

type ClusterData = {
  totalPods: number;
  cpuUsage: number;
  ramUsage: number;
  healthyTargets: number;
  totalTargets: number;
};

export default function Home() {
  const [data, setData] = useState<ClusterData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/cluster');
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

  const healthRatio = data ? Math.round((data.healthyTargets / data.totalTargets) * 100) : 0;

  // Genel sağlık durumunu hesapla — bilmeyene anlatım için
  const getOverallHealth = () => {
    if (!data) return null;

    const cpuOk = data.cpuUsage < 70;
    const ramOk = data.ramUsage < 70;
    const targetsOk = healthRatio >= 90;

    if (cpuOk && ramOk && targetsOk) {
      return {
        level: 'healthy',
        title: 'Sisteminiz sağlıklı çalışıyor',
        description: `${data.totalPods} pod (uygulama birimi) aktif durumda, kaynak kullanımı normal seviyede.`,
        icon: <CircleCheck className="w-8 h-8 text-green-600 dark:text-green-400" />,
        bg: 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950',
        border: 'border-green-200 dark:border-green-800',
        titleColor: 'text-green-900 dark:text-green-100',
        descColor: 'text-green-700 dark:text-green-300',
      };
    }

    if (healthRatio < 70 || data.cpuUsage > 85 || data.ramUsage > 85) {
      return {
        level: 'critical',
        title: 'Sisteminizde dikkat gerektiren bir durum var',
        description: 'Bazı servisler yanıt vermiyor veya kaynak kullanımı yüksek. Detaylar için aşağıdaki kartlara bakın.',
        icon: <CircleX className="w-8 h-8 text-red-600 dark:text-red-400" />,
        bg: 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950 dark:to-rose-950',
        border: 'border-red-200 dark:border-red-800',
        titleColor: 'text-red-900 dark:text-red-100',
        descColor: 'text-red-700 dark:text-red-300',
      };
    }

    return {
      level: 'warning',
      title: 'Sisteminiz çalışıyor, ancak izlenmesi gereken durumlar var',
      description: `${data.totalPods} pod aktif, ancak kaynak kullanımı normalin üzerinde. Trend grafiğini takip edin.`,
      icon: <CircleAlert className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />,
      bg: 'bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950 dark:to-amber-950',
      border: 'border-yellow-200 dark:border-yellow-800',
      titleColor: 'text-yellow-900 dark:text-yellow-100',
      descColor: 'text-yellow-700 dark:text-yellow-300',
    };
  };

  const overallHealth = getOverallHealth();

  const formatLastUpdate = () => {
    if (!lastUpdate) return '—';
    const seconds = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);
    if (seconds < 5) return 'şimdi';
    if (seconds < 60) return `${seconds} saniye önce`;
    return `${Math.floor(seconds / 60)} dakika önce`;
  };

  type CardProps = {
    icon: React.ReactNode;
    iconBg: string;
    barColor: string;
    label: string;
    value: string | number | null;
    sublabel: string;
    explanation: string;
  };

  const Card = ({ icon, iconBg, barColor, label, value, sublabel, explanation }: CardProps) => (
    <div className="group relative overflow-hidden bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 hover:shadow-md hover:-translate-y-0.5 transition-all">
      <div className={`absolute top-0 left-0 right-0 h-1 ${barColor}`} />
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      {value === null ? (
        <div className="mt-2 skeleton h-9 w-24" />
      ) : (
        <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-zinc-50">{value}</p>
      )}
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{sublabel}</p>
      <p className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
        {explanation}
      </p>
    </div>
  );

  const healthBarColor =
    healthRatio >= 90 ? 'bg-green-500' : healthRatio >= 70 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Genel Bakış</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Bu sayfa, Kubernetes sisteminizin anlık genel durumunu özetler. Aşağıdaki bilgiler her 10 saniyede bir otomatik olarak yenilenir.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            <RefreshCw className="w-4 h-4" />
            <span>Son güncelleme: {formatLastUpdate()}</span>
          </div>
        </header>

        {/* SAĞLIK ÖZETİ BANNER */}
        {overallHealth && (
          <div className={`mb-6 rounded-xl border p-5 ${overallHealth.bg} ${overallHealth.border}`}>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">{overallHealth.icon}</div>
              <div className="flex-1">
                <h2 className={`text-lg font-bold ${overallHealth.titleColor}`}>
                  {overallHealth.title}
                </h2>
                <p className={`mt-1 text-sm ${overallHealth.descColor}`}>
                  {overallHealth.description}
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-4">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">Veri alınamadı: {error}</p>
          </div>
        )}

        {/* SİSTEM SAĞLIK SKORU — büyük gösterge */}
        <div className="mb-6">
          <HealthScoreCard />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card
            icon={<Boxes className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
            iconBg="bg-blue-100 dark:bg-blue-950"
            barColor="bg-blue-500"
            label="Toplam Pod"
            value={data ? data.totalPods : null}
            sublabel="Sistemdeki uygulama birimleri"
            explanation="Pod, Kubernetes'in en küçük çalışma birimidir; içinde bir veya birkaç uygulama konteyneri barındırır. Yüksek pod sayısı sistemin dolu olduğunu gösterir."
          />
          <Card
            icon={<Cpu className="w-5 h-5 text-orange-600 dark:text-orange-400" />}
            iconBg="bg-orange-100 dark:bg-orange-950"
            barColor="bg-orange-500"
            label="CPU Yükü"
            value={data ? `${data.cpuUsage}%` : null}
            sublabel="Son 5 dakika ortalaması"
            explanation="CPU (işlemci) ne kadar meşgul olduğunu gösterir. %70 altında normal, %85 üstü yüksek yük anlamına gelir."
          />
          <Card
            icon={<MemoryStick className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
            iconBg="bg-purple-100 dark:bg-purple-950"
            barColor="bg-purple-500"
            label="RAM Kullanımı"
            value={data ? `${data.ramUsage}%` : null}
            sublabel="Cluster geneli anlık"
            explanation="RAM (sistem belleği) ne kadarının kullanıldığını gösterir. Yüksek değer uygulamaların yavaşlamasına yol açabilir."
          />
          <Card
            icon={<Activity className="w-5 h-5 text-green-600 dark:text-green-400" />}
            iconBg="bg-green-100 dark:bg-green-950"
            barColor={data ? healthBarColor : 'bg-zinc-300 dark:bg-zinc-700'}
            label="Sağlıklı Hedefler"
            value={data ? `${data.healthyTargets} / ${data.totalTargets}` : null}
            sublabel="İzleme noktalarının durumu"
            explanation="Prometheus tarafından izlenen 'hedef' adı verilen veri kaynaklarıdır. Hepsinin yeşil olması, izleme verilerinin güvenilir olduğunu gösterir."
          />
        </div>

        <div className="mt-6">
          <TrendChart />
        </div>

        <div className="mt-6">
          <BoxPlotChart />
        </div>
      </div>
    </div>
  );
}