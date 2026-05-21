'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Info } from 'lucide-react';

type Stats = {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  avg: number;
  count: number;
};

type DistributionData = {
  cpu: Stats;
  ram: Stats;
  periodMinutes: number;
};

export default function BoxPlotChart() {
  const [data, setData] = useState<DistributionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/cluster/distribution');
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

  // Kullanıcı dostu yorum üret
  const interpret = (stats: Stats, name: string) => {
    const range = stats.max - stats.min;
    const stable = range < 10;
    const high = stats.avg > 70;
    const moderate = stats.avg > 40;

    if (high) {
      return `${name} kullanımı yüksek seviyede (ortalama %${stats.avg}). Sistemin yoğun bir dönemden geçtiği görülüyor. Pik değer %${stats.max}'a ulaştı.`;
    }
    if (moderate) {
      return `${name} kullanımı orta seviyede (ortalama %${stats.avg}). Sistem normal bir yük altında çalışıyor.`;
    }
    if (stable) {
      return `${name} kullanımı stabil ve düşük (ortalama %${stats.avg}, %${stats.min} - %${stats.max} aralığında). Sistem rahat çalışıyor, kapasite fazlasıyla yeterli.`;
    }
    return `${name} kullanımı düşük ortalamada (%${stats.avg}) ancak bazı dalgalanmalar mevcut (%${stats.min} - %${stats.max} arası). Anlık tepe noktalar görülüyor.`;
  };

  // Tek bir metrik için box-plot bileşeni
  const BoxPlot = ({
    stats,
    name,
    color,
    bgColor,
  }: {
    stats: Stats;
    name: string;
    color: string;
    bgColor: string;
  }) => {
    // Görsel ölçek — değerleri 0-100 arası yüzde olarak konumlandır
    const scale = (v: number) => Math.min(Math.max(v, 0), 100);

    return (
      <div className="bg-zinc-50 dark:bg-zinc-800/30 rounded-xl p-5 border border-zinc-200 dark:border-zinc-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">{name}</h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">{stats.count} ölçüm</span>
        </div>

        {/* Box-plot görsel */}
        <div className="relative h-20 mb-3">
          {/* Arka plan — sağlıklı/orta/riskli bölgeleri */}
          <div className="absolute top-1/2 -translate-y-1/2 w-full h-8 rounded-md overflow-hidden flex">
            <div className="bg-green-100 dark:bg-green-950/50" style={{ width: '50%' }} />
            <div className="bg-yellow-100 dark:bg-yellow-950/50" style={{ width: '30%' }} />
            <div className="bg-red-100 dark:bg-red-950/50" style={{ width: '20%' }} />
          </div>

          {/* Min-Max çizgisi (whisker) */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-0.5 bg-zinc-400 dark:bg-zinc-500"
            style={{
              left: `${scale(stats.min)}%`,
              width: `${scale(stats.max) - scale(stats.min)}%`,
            }}
          />

          {/* Min ucu */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-zinc-400 dark:bg-zinc-500"
            style={{ left: `${scale(stats.min)}%` }}
          />

          {/* Max ucu */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-zinc-400 dark:bg-zinc-500"
            style={{ left: `${scale(stats.max)}%` }}
          />

          {/* Box (Q1 - Q3) */}
          <div
            className={`absolute top-1/2 -translate-y-1/2 h-6 rounded ${bgColor} border-2 ${color}`}
            style={{
              left: `${scale(stats.q1)}%`,
              width: `${Math.max(scale(stats.q3) - scale(stats.q1), 0.5)}%`,
            }}
          />

          {/* Medyan çizgisi (orta nokta) */}
          <div
            className={`absolute top-1/2 -translate-y-1/2 w-0.5 h-6 ${color.replace('border-', 'bg-')}`}
            style={{ left: `${scale(stats.median)}%` }}
          />

          {/* Ortalama (büyük nokta) */}
          <div
            className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900 ${color.replace('border-', 'bg-')}`}
            style={{ left: `calc(${scale(stats.avg)}% - 6px)` }}
            title={`Ortalama: %${stats.avg}`}
          />

          {/* Ölçek etiketleri */}
          <div className="absolute bottom-0 left-0 right-0 flex justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Sayısal değerler */}
        <div className="grid grid-cols-5 gap-2 text-center mb-3">
          <div>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Min</p>
            <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">%{stats.min}</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Alt Çeyrek</p>
            <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">%{stats.q1}</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Ortanca</p>
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">%{stats.median}</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Üst Çeyrek</p>
            <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">%{stats.q3}</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Max</p>
            <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">%{stats.max}</p>
          </div>
        </div>

        {/* Kullanıcı dostu yorum */}
        <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-800 dark:text-blue-200 leading-relaxed">
            {interpret(stats, name)}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Kullanım Dağılımı (Son 30 Dakika)</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Anlık değerin yanı sıra son yarım saatteki dağılımı görsel olarak gösterir
          </p>
        </div>
      </div>

      {/* Açıklama metni — bilmeyen kullanıcı için */}
      <div className="mb-5 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
        <strong className="text-zinc-700 dark:text-zinc-300">Nasıl okunur:</strong> Renkli kutu, değerlerin yarıya yakınının (orta yüzde 50'sinin) hangi aralıkta gezdiğini gösterir. İçindeki dik çizgi <strong>ortanca</strong> (en orta değer), büyük yuvarlak nokta <strong>ortalama</strong>dır. Kutunun iki tarafındaki ince çizgiler en küçük ve en büyük değerleri belirtir. Yatay arka plan: <span className="text-green-700 dark:text-green-400 font-semibold">yeşil</span> sağlıklı, <span className="text-yellow-700 dark:text-yellow-400 font-semibold">sarı</span> orta, <span className="text-red-700 dark:text-red-400 font-semibold">kırmızı</span> yüksek yüktür.
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="skeleton h-48 w-full" />
          <div className="skeleton h-48 w-full" />
        </div>
      ) : !data ? (
        <div className="h-48 flex items-center justify-center text-zinc-500 dark:text-zinc-400 text-sm">
          Henüz yeterli veri yok. Birkaç dakika sonra tekrar bakın.
        </div>
      ) : (
        <div className="space-y-4">
          <BoxPlot
            stats={data.cpu}
            name="İşlemci Yükü"
            color="border-orange-500"
            bgColor="bg-orange-200/60 dark:bg-orange-900/40"
          />
          <BoxPlot
            stats={data.ram}
            name="Bellek Kullanımı"
            color="border-purple-500"
            bgColor="bg-purple-200/60 dark:bg-purple-900/40"
          />
        </div>
      )}
    </div>
  );
}