'use client';

import { useState, useEffect } from 'react';
import { Heart, TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';

type HealthTrend = {
  currentHealth: number;
  previousHealth: number;
  change: number;
  trend: 'improving' | 'stable' | 'declining';
  dataPoints: number;
};

export default function HealthScoreCard() {
  const [data, setData] = useState<HealthTrend | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/cluster/health-trend');
        if (!res.ok) return;
        const json = await res.json();
        setData(json);
      } catch {
        // sessizce geç
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Saglik puanı temasi
  const getHealthTheme = (score: number) => {
    if (score >= 90) {
      return {
        bg: 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950',
        border: 'border-green-200 dark:border-green-800',
        scoreColor: 'text-green-600 dark:text-green-400',
        scoreBg: 'bg-green-500',
        label: 'Mükemmel',
        description: 'Sistem en üst düzeyde performansla çalışıyor.',
      };
    }
    if (score >= 70) {
      return {
        bg: 'bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950 dark:to-amber-950',
        border: 'border-yellow-200 dark:border-yellow-800',
        scoreColor: 'text-yellow-600 dark:text-yellow-400',
        scoreBg: 'bg-yellow-500',
        label: 'İyi',
        description: 'Sistem genel olarak iyi durumda, bazı bileşenler dikkat istiyor.',
      };
    }
    if (score >= 50) {
      return {
        bg: 'bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950',
        border: 'border-orange-200 dark:border-orange-800',
        scoreColor: 'text-orange-600 dark:text-orange-400',
        scoreBg: 'bg-orange-500',
        label: 'Orta',
        description: 'Sistemde dikkat gerektiren sorunlar var.',
      };
    }
    return {
      bg: 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950 dark:to-rose-950',
      border: 'border-red-200 dark:border-red-800',
      scoreColor: 'text-red-600 dark:text-red-400',
      scoreBg: 'bg-red-500',
      label: 'Kritik',
      description: 'Sistem ciddi sorunlar yaşıyor, acil müdahale gerekli.',
    };
  };

  // Trend gostergesi
  const getTrendInfo = (trend: string, change: number) => {
    if (trend === 'improving') {
      return {
        icon: <TrendingUp className="w-5 h-5" />,
        color: 'text-green-600 dark:text-green-400',
        bg: 'bg-green-100 dark:bg-green-950',
        label: 'İyileşme eğiliminde',
        detail: `Son yarım saatte %${Math.abs(change)} arttı`,
      };
    }
    if (trend === 'declining') {
      return {
        icon: <TrendingDown className="w-5 h-5" />,
        color: 'text-red-600 dark:text-red-400',
        bg: 'bg-red-100 dark:bg-red-950',
        label: 'Kötüleşme eğiliminde',
        detail: `Son yarım saatte %${Math.abs(change)} düştü`,
      };
    }
    return {
      icon: <Minus className="w-5 h-5" />,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-100 dark:bg-blue-950',
      label: 'Stabil',
      detail: 'Son yarım saatte önemli bir değişim yok',
    };
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
        <div className="skeleton h-40 w-full" />
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const theme = getHealthTheme(data.currentHealth);
  const trendInfo = getTrendInfo(data.trend, data.change);

  return (
    <div className={`rounded-xl border p-6 ${theme.bg} ${theme.border}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/60 dark:bg-zinc-900/60 flex items-center justify-center">
            <Heart className={`w-5 h-5 ${theme.scoreColor}`} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Sistem Sağlık Skoru</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Anlık genel durum ve son yarım saatlik eğilim
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* SOL — Büyük yüzde */}
        <div className="flex flex-col items-center md:items-start justify-center">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1">
            Genel Sağlık
          </p>
          <div className="flex items-baseline gap-1">
            <span className={`text-6xl font-bold ${theme.scoreColor}`}>
              {Math.round(data.currentHealth)}
            </span>
            <span className={`text-2xl font-bold ${theme.scoreColor}`}>%</span>
          </div>
          <p className={`mt-1 text-sm font-semibold ${theme.scoreColor}`}>
            {theme.label}
          </p>
        </div>

        {/* ORTA — Trend */}
        <div className="flex flex-col justify-center">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
            Eğilim
          </p>
          <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg ${trendInfo.bg} w-fit`}>
            <span className={trendInfo.color}>{trendInfo.icon}</span>
            <span className={`text-sm font-bold ${trendInfo.color}`}>{trendInfo.label}</span>
          </div>
          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{trendInfo.detail}</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
            Önceki: %{Math.round(data.previousHealth)} → Şu an: %{Math.round(data.currentHealth)}
          </p>
        </div>

        {/* SAĞ — Sağlık çubuğu */}
        <div className="flex flex-col justify-center">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
            Görsel Ölçek
          </p>
          <div className="relative">
            <div className="h-4 w-full bg-white/60 dark:bg-zinc-900/60 rounded-full overflow-hidden shadow-inner">
              <div
                className={`h-full ${theme.scoreBg} transition-all duration-500`}
                style={{ width: `${data.currentHealth}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-zinc-500 dark:text-zinc-400">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {theme.description}
          </p>
        </div>
      </div>

      {/* Alt bilgi — bilmeyen kullanıcı için */}
      <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-zinc-700 flex items-start gap-2">
        <Info className="w-4 h-4 text-zinc-500 dark:text-zinc-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Sağlık skoru, çalışan pod sayısının toplam pod sayısına oranıdır.
          %100 tüm pod&apos;ların sağlıklı olduğunu, düşük değerler bazı pod&apos;ların
          sorun yaşadığını gösterir. Bu skor son yarım saatlik veriye göre hesaplanır
          ve {data.dataPoints} ölçüm noktasına dayanır.
        </p>
      </div>
    </div>
  );
}