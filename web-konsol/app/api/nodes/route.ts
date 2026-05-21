import { NextResponse } from "next/server";
import { queryPrometheus } from "@/app/lib/prometheus";

type NodeData = {
  name: string;
  cpuCores: number;
  ramTotalBytes: number;
  cpuUsage: number;
  ramUsage: number;
  podCount: number;
};

export async function GET() {
  try {
    const [
      cpuCoresResult,
      ramTotalResult,
      cpuUsageResult,
      ramUsageResult,
      podCountResult,
    ] = await Promise.all([
      queryPrometheus('count(node_cpu_seconds_total{mode="idle"}) by (instance)'),
      queryPrometheus("node_memory_MemTotal_bytes"),
      queryPrometheus(
        '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) by (instance) * 100)'
      ),
      queryPrometheus(
        "100 * (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes))"
      ),
      queryPrometheus("count(kube_pod_info) by (node)"),
    ]);

    // instance (host:port) bazli node verilerini birlestir
    const nodes = new Map<string, NodeData>();

    for (const item of cpuCoresResult) {
      const instance = item.metric.instance || "unknown";
      nodes.set(instance, {
        name: instance,
        cpuCores: parseInt(item.value[1], 10),
        ramTotalBytes: 0,
        cpuUsage: 0,
        ramUsage: 0,
        podCount: 0,
      });
    }

    for (const item of ramTotalResult) {
      const instance = item.metric.instance || "unknown";
      const node = nodes.get(instance);
      if (node) node.ramTotalBytes = parseFloat(item.value[1]);
    }

    for (const item of cpuUsageResult) {
      const instance = item.metric.instance || "unknown";
      const node = nodes.get(instance);
      if (node) node.cpuUsage = Math.round(parseFloat(item.value[1]) * 10) / 10;
    }

    for (const item of ramUsageResult) {
      const instance = item.metric.instance || "unknown";
      const node = nodes.get(instance);
      if (node) node.ramUsage = Math.round(parseFloat(item.value[1]) * 10) / 10;
    }

    // Pod sayisini kube_pod_info'dan al (node etiketi instance ile eslesmeyebilir)
    // O yuzden tum pod sayisini toplam olarak kullaniyoruz
    let totalPods = 0;
    for (const item of podCountResult) {
      totalPods += parseInt(item.value[1], 10);
    }

    // Tek node varsa pod sayisini ona ata
    if (nodes.size === 1) {
      for (const node of nodes.values()) {
        node.podCount = totalPods;
      }
    } else {
      // Birden fazla node varsa node etiketine gore ata
      for (const item of podCountResult) {
        const nodeName = item.metric.node || "";
        for (const node of nodes.values()) {
          if (node.name.includes(nodeName)) {
            node.podCount = parseInt(item.value[1], 10);
          }
        }
      }
    }

    const list = Array.from(nodes.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    return NextResponse.json({ nodes: list, total: list.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}