import { NextResponse } from "next/server";

const PROMETHEUS_URL = "http://127.0.0.1:9090";

// Saglikli pod orani: son 30 dakikadaki egilim
export async function GET() {
  try {
    const end = Math.floor(Date.now() / 1000);
    const start = end - 30 * 60; // son 30 dakika
    const step = 60; // her dakikada bir nokta

    // Saglikli pod orani = (Running pod / Toplam pod) * 100
    const query = encodeURIComponent(
      '(count(kube_pod_status_phase{phase="Running"} == 1) / count(kube_pod_info)) * 100'
    );
    const url = `${PROMETHEUS_URL}/api/v1/query_range?query=${query}&start=${start}&end=${end}&step=${step}`;

    const res = await fetch(url, { cache: "no-store" });
    const json = await res.json();
    const values: [number, string][] = json.data?.result?.[0]?.values ?? [];

    if (values.length === 0) {
      return NextResponse.json({
        currentHealth: 100,
        previousHealth: 100,
        change: 0,
        trend: "stable",
        dataPoints: 0,
      });
    }

    const numericValues = values.map(([, v]) => parseFloat(v)).filter(v => !isNaN(v));

    const currentHealth = numericValues[numericValues.length - 1];
    // Karsilastirma noktasi: 15 dakika once
    const compareIdx = Math.max(0, Math.floor(numericValues.length / 2));
    const previousHealth = numericValues[compareIdx];

    const change = currentHealth - previousHealth;
    const absChange = Math.abs(change);

    let trend: "improving" | "stable" | "declining";
    if (absChange < 5) trend = "stable";
    else if (change > 0) trend = "improving";
    else trend = "declining";

    return NextResponse.json({
      currentHealth: Math.round(currentHealth * 10) / 10,
      previousHealth: Math.round(previousHealth * 10) / 10,
      change: Math.round(change * 10) / 10,
      trend,
      dataPoints: numericValues.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}