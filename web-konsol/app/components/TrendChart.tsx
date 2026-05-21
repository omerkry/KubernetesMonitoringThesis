'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';

type Point = { time: string; cpu: number; ram: number };

export default function TrendChart() {
  const [data, setData] = useState<Point[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch('/api/cluster/history');
        if (!res.ok) return;
        const json = await res.json();
        setData(json.series ?? []);
      } catch {
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
    const interval = setInterval(fetchHistory, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Son 30 Dakika Trendi</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">CPU ve RAM kullanim yuzdesi</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="skeleton h-72 w-full" />
      ) : data.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-zinc-500 dark:text-zinc-400 text-sm">
          Henuz yeterli veri yok. Birkac dakika sonra tekrar bakin.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={288}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'currentColor' }} className="text-zinc-500 dark:text-zinc-400" />
            <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} className="text-zinc-500 dark:text-zinc-400" tickFormatter={(v) => `${v}%`} />
            <Tooltip
              contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.95)', border: 'none', borderRadius: '8px', fontSize: '12px', color: '#fff' }}
              labelStyle={{ color: '#a1a1aa', marginBottom: 4 }}
              formatter={(v) => `${v}%`}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} iconType="circle" />
            <Line type="monotone" dataKey="cpu" name="CPU" stroke="#f97316" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="ram" name="RAM" stroke="#a855f7" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}