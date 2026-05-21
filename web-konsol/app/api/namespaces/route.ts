import { NextResponse } from "next/server";
import { queryPrometheus } from "@/app/lib/prometheus";

export async function GET() {
  try {
    const [
      podInfoResult,
      runningResult,
      podDetailsResult,
    ] = await Promise.all([
      queryPrometheus("count(kube_pod_info) by (namespace)"),
      queryPrometheus('count(kube_pod_status_phase{phase="Running"} == 1) by (namespace)'),
      queryPrometheus("kube_pod_info"),
    ]);

    type Pod = {
      name: string;
      node: string;
    };

    type Namespace = {
      name: string;
      totalPods: number;
      runningPods: number;
      pods: Pod[];
    };

    const namespaces = new Map<string, Namespace>();

    // Toplam pod sayıları
    for (const item of podInfoResult) {
      const name = item.metric.namespace || "unknown";
      const totalPods = parseInt(item.value[1], 10);
      namespaces.set(name, { name, totalPods, runningPods: 0, pods: [] });
    }

    // Çalışan pod sayıları
    for (const item of runningResult) {
      const name = item.metric.namespace || "unknown";
      const runningPods = parseInt(item.value[1], 10);
      const existing = namespaces.get(name);
      if (existing) {
        existing.runningPods = runningPods;
      } else {
        namespaces.set(name, { name, totalPods: 0, runningPods, pods: [] });
      }
    }

    // Pod detayları — her namespace için pod listesi
    for (const item of podDetailsResult) {
      const ns = item.metric.namespace || "unknown";
      const podName = item.metric.pod || "unknown";
      const node = item.metric.node || "unknown";
      const namespace = namespaces.get(ns);
      if (namespace) {
        namespace.pods.push({ name: podName, node });
      }
    }

    // Her namespace'in pod listesini sırala
    for (const ns of namespaces.values()) {
      ns.pods.sort((a, b) => a.name.localeCompare(b.name));
    }

    const list = Array.from(namespaces.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    return NextResponse.json({ namespaces: list, total: list.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}