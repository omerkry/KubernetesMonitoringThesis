import { NextResponse } from "next/server";

const PROMETHEUS_URL = "http://127.0.0.1:9090";

// Bir sayi dizisinden istatistik hesaplar
function calculateStats(values: number[]) {
  if (values.length === 0) {
    return { min: 0, q1: 0, median: 0, q3: 0, max: 0, avg: 0, count: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const sum = sorted.reduce((a, b) => a + b, 0);
  const avg = sum / sorted.length;

  const percentile = (p: number) => {
    const idx = (sorted.length - 1) * p;
    const lower = Math.floor(idx);
    const upper = Math.ceil(idx);
    if (lower === upper) return sorted[lower];
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (idx - lower);
  };

  return {
    min: Math.round(min * 10) / 10,
    q1: Math.round(percentile(0.25) * 10) / 10,
    median: Math.round(percentile(0.5) * 10) / 10,
    q3: Math.round(percentile(0.75) * 10) / 10,
    max: Math.round(max * 10) / 10,
    avg: Math.round(avg * 10) / 10,
    count: sorted.length,
  };
}

export async function GET() {
  try {
    const end = Math.floor(Date.now() / 1000);
    const start = end - 30 * 60; // son 30 dakika
    const step = 30; // her 30 saniyede bir nokta — daha yogun veri

    const cpuQuery = encodeURIComponent(
      '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)'
    );
    const ramQuery = encodeURIComponent(
      '100 * (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes))'
    );

    const cpuUrl = `${PROMETHEUS_URL}/api/v1/query_range?query=${cpuQuery}&start=${start}&end=${end}&step=${step}`;
    const ramUrl = `${PROMETHEUS_URL}/api/v1/query_range?query=${ramQuery}&start=${start}&end=${end}&step=${step}`;

    const [cpuRes, ramRes] = await Promise.all([
      fetch(cpuUrl, { cache: "no-store" }),
      fetch(ramUrl, { cache: "no-store" }),
    ]);

    const cpuJson = await cpuRes.json();
    const ramJson = await ramRes.json();

    const cpuValues: number[] = (cpuJson.data?.result?.[0]?.values ?? [])
      .map((pair: [number, string]) => parseFloat(pair[1]))
      .filter((v: number) => !isNaN(v));

    const ramValues: number[] = (ramJson.data?.result?.[0]?.values ?? [])
      .map((pair: [number, string]) => parseFloat(pair[1]))
      .filter((v: number) => !isNaN(v));

    return NextResponse.json({
      cpu: calculateStats(cpuValues),
      ram: calculateStats(ramValues),
      periodMinutes: 30,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}