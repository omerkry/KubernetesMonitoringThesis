// Prometheus'a istek atan ortak yardımcı fonksiyon.
// Hem cluster özet API'si hem de pod listesi API'si bunu kullanacak.

const PROMETHEUS_URL = "http://127.0.0.1:9090";

export type PromValue = {
  metric: Record<string, string>;
  value: [number, string];
};

export async function queryPrometheus(query: string): Promise<PromValue[]> {
  const url = `${PROMETHEUS_URL}/api/v1/query?query=${encodeURIComponent(query)}`;

  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Prometheus isteği başarısız: ${response.status}`);
  }

  const data = await response.json();

  if (data.status !== "success") {
    throw new Error(`Prometheus hatası: ${data.error || "bilinmeyen"}`);
  }

  return data.data.result;
}