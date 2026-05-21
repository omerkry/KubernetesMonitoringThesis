import { NextResponse } from "next/server";

const PROMETHEUS_URL = "http://127.0.0.1:9090";

// Prometheus'un range query endpoint'ini kullanarak
// belirli bir zaman araliginda CPU ve RAM ortalamasini ceker.
export async function GET() {
  try {
    const end = Math.floor(Date.now() / 1000);
    const start = end - 30 * 60; // son 30 dakika
    const step = 60; // her 60 saniyede bir nokta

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

    const cpuValues: [number, string][] = cpuJson.data?.result?.[0]?.values ?? [];
    const ramValues: [number, string][] = ramJson.data?.result?.[0]?.values ?? [];

    // İki seriyi tek bir time-indexed diziye birlestir
    const series = cpuValues.map(([ts, cpu], i) => {
      const ramPair = ramValues[i];
      const ram = ramPair ? parseFloat(ramPair[1]) : 0;
      const date = new Date(ts * 1000);
      const label = `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
      return {
        time: label,
        cpu: Math.round(parseFloat(cpu) * 10) / 10,
        ram: Math.round(ram * 10) / 10,
      };
    });

    return NextResponse.json({ series });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}