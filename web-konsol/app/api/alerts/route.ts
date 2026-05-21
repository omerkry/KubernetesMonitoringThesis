import { NextResponse } from "next/server";

const ALERTMANAGER_URL = "http://127.0.0.1:9093";

type AlertmanagerAlert = {
  labels: Record<string, string>;
  annotations: Record<string, string>;
  startsAt: string;
  endsAt: string;
  generatorURL: string;
  status: {
    state: string;
    silencedBy: string[];
    inhibitedBy: string[];
  };
  fingerprint: string;
};

// Etiketleri turkce isimle eslestir
const alertNameTranslate: Record<string, string> = {
  // Bizim yazdiklarimiz
  YuksekCPUKullanimi: "Yüksek CPU Kullanımı",
  YuksekRAMKullanimi: "Yüksek RAM Kullanımı",
  PodCalismaDisinda: "Pod Çalışmıyor",
  IzlemeHedefiKapali: "İzleme Hedefi Kapalı",
  PodSurekliYenidenBaslatiliyor: "Pod Sürekli Yeniden Başlatılıyor",
  // Kubernetes'in kendi alertleri
  etcdInsufficientMembers: "etcd Yetersiz Üye",
  etcdMembersDown: "etcd Üyeleri Çalışmıyor",
  etcdNoLeader: "etcd Lider Yok",
  TargetDown: "İzleme Hedefi Düştü",
  KubePodCrashLooping: "Pod Sürekli Çöküyor",
  KubePodNotReady: "Pod Hazır Değil",
  KubeDeploymentReplicasMismatch: "Deployment Replika Uyumsuzluğu",
  KubeNodeNotReady: "Sunucu Hazır Değil",
  KubeNodeUnreachable: "Sunucuya Ulaşılamıyor",
  KubeAPIDown: "Kubernetes API Çalışmıyor",
  KubeControllerManagerDown: "Controller Manager Çalışmıyor",
  KubeSchedulerDown: "Scheduler Çalışmıyor",
};

// Bazi sistem alertleri icin insan dili aciklamalari
const humanMessageOverrides: Record<string, string> = {
  etcdInsufficientMembers:
    "Cluster veritabanı (etcd) yedek üye eksikliği bildiriyor. Üretim ortamında 3+ üye olur; Minikube'da tek üye var, bu normal bir durum.",
  etcdMembersDown:
    "Cluster veritabanı üyelerinden biri yanıt vermiyor. Üretim ortamında acil dikkat gerektirir.",
  TargetDown:
    "Bir izleme noktası yanıt vermiyor. Minikube'da bazı sistem servisleri güvenlik nedeniyle izlemeye kapalıdır.",
  KubePodCrashLooping:
    "Bir pod sürekli çöküp yeniden başlatılıyor; uygulamada kalıcı bir sorun olabilir.",
  KubeNodeNotReady:
    "Bir sunucu hazır olmadığını bildiriyor. Üzerindeki podlar etkilenebilir.",
};

// Sistem alertlerinin kategorisini "sistem" olarak isaretle
const isSystemAlert = (rawName: string): boolean => {
  return rawName.startsWith("Kube") ||
         rawName.startsWith("etcd") ||
         rawName === "TargetDown" ||
         rawName === "Watchdog";
};

const severityTranslate: Record<string, string> = {
  critical: "Kritik",
  warning: "Uyarı",
  info: "Bilgi",
};

const categoryTranslate: Record<string, string> = {
  kaynak: "Kaynak",
  pod: "Pod",
  izleme: "İzleme",
  sistem: "Sistem",
  diger: "Diğer",
};

export async function GET() {
  try {
    const res = await fetch(`${ALERTMANAGER_URL}/api/v2/alerts?active=true&silenced=false&inhibited=false&unprocessed=false`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { alerts: [], error: `Alertmanager hatası: ${res.status}` },
        { status: 200 }
      );
    }

    const alerts: AlertmanagerAlert[] = await res.json();

    // Suresi gecmis (resolved) olanlari ele
    const activeAlerts = alerts.filter(
  (a) => a.status.state === "active" && a.labels.alertname !== "Watchdog"
);

    // Web konsol icin sadelestir
    const simplified = activeAlerts.map((a) => {
      const rawName = a.labels.alertname || "Bilinmeyen";
      const severity = a.labels.severity || "info";
      // Sistem alerti ise kategoriyi otomatik olarak "sistem" yap
      const category = isSystemAlert(rawName) ? "sistem" : (a.labels.category || "diger");
      // Insan mesaji: ozel override varsa onu kullan, yoksa annotation'dan al
      const humanMessage = humanMessageOverrides[rawName] ||
                          a.annotations.human ||
                          a.annotations.description ||
                          "";

      return {
        id: a.fingerprint,
        name: alertNameTranslate[rawName] || rawName,
        rawName,
        severity,
        severityLabel: severityTranslate[severity] || severity,
        category,
        categoryLabel: categoryTranslate[category] || category,
        summary: a.annotations.summary || "",
        description: a.annotations.description || "",
        humanMessage,
        startsAt: a.startsAt,
        namespace: a.labels.namespace || null,
        pod: a.labels.pod || null,
        instance: a.labels.instance || null,
        job: a.labels.job || null,
      };
    });

    // Onem sirasina gore: critical once
    const severityOrder: Record<string, number> = { critical: 0, warning: 1, info: 2 };
    simplified.sort((a, b) => {
      const so = (severityOrder[a.severity] ?? 99) - (severityOrder[b.severity] ?? 99);
      if (so !== 0) return so;
      return new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime();
    });

    // Ozet sayilari
    const criticalCount = simplified.filter((a) => a.severity === "critical").length;
    const warningCount = simplified.filter((a) => a.severity === "warning").length;

    return NextResponse.json({
      alerts: simplified,
      total: simplified.length,
      criticalCount,
      warningCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json(
      { alerts: [], total: 0, criticalCount: 0, warningCount: 0, error: message },
      { status: 200 }
    );
  }
}