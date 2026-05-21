import { NextResponse } from "next/server";
import { queryPrometheus } from "@/app/lib/prometheus";

// Bu API route'u cluster'daki tüm pod'ların listesini ve durumlarını döner.
// İki sorguyu birleştirir: kube_pod_info (meta bilgi) ve kube_pod_status_phase (durum).

type Pod = {
  name: string;
  namespace: string;
  node: string;
  phase: string;
};

export async function GET() {
  try {
    const [podInfoResult, podPhaseResult] = await Promise.all([
      queryPrometheus("kube_pod_info"),
      queryPrometheus("kube_pod_status_phase == 1"),
    ]);

    // Önce pod adına göre durum haritası oluştur
    const phaseMap = new Map<string, string>();
    for (const item of podPhaseResult) {
      const podKey = `${item.metric.namespace}/${item.metric.pod}`;
      phaseMap.set(podKey, item.metric.phase);
    }

    // Sonra her pod için tam kayıt oluştur
    const pods: Pod[] = podInfoResult.map((item) => {
      const namespace = item.metric.namespace || "unknown";
      const name = item.metric.pod || "unknown";
      const node = item.metric.node || "unknown";
      const podKey = `${namespace}/${name}`;
      const phase = phaseMap.get(podKey) || "Unknown";

      return { name, namespace, node, phase };
    });

    // Namespace ve pod adına göre sırala
    pods.sort((a, b) => {
      if (a.namespace !== b.namespace) {
        return a.namespace.localeCompare(b.namespace);
      }
      return a.name.localeCompare(b.name);
    });

    return NextResponse.json({ pods, total: pods.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}