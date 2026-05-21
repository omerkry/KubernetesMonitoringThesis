import { NextResponse } from "next/server";
import { queryPrometheus } from "@/app/lib/prometheus";

export async function GET() {
  try {
    const [
      totalPodsResult,
      cpuUsageResult,
      ramUsageResult,
      upTargetsResult,
    ] = await Promise.all([
      queryPrometheus("sum(kube_pod_info)"),
      queryPrometheus(
        '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)'
      ),
      queryPrometheus(
        "100 * (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes))"
      ),
      queryPrometheus("up"),
    ]);

    const totalPods = parseFloat(totalPodsResult[0]?.value[1] ?? "0");
    const cpuUsage = parseFloat(cpuUsageResult[0]?.value[1] ?? "0");
    const ramUsage = parseFloat(ramUsageResult[0]?.value[1] ?? "0");

    const totalTargets = upTargetsResult.length;
    const healthyTargets = upTargetsResult.filter(
      (item) => item.value[1] === "1"
    ).length;

    return NextResponse.json({
      totalPods: Math.round(totalPods),
      cpuUsage: Math.round(cpuUsage * 10) / 10,
      ramUsage: Math.round(ramUsage * 10) / 10,
      healthyTargets,
      totalTargets,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}