import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function POST() {
  try {
    const podName = `demo-stress-${Date.now()}`;

    const podYaml = `
apiVersion: v1
kind: Pod
metadata:
  name: ${podName}
  namespace: default
  labels:
    app: demo-stress
spec:
  containers:
  - name: stress
    image: polinux/stress
    command: ["stress"]
    args: ["--cpu", "2", "--timeout", "45s"]
    resources:
      requests:
        cpu: "100m"
        memory: "64Mi"
      limits:
        cpu: "2000m"
        memory: "128Mi"
  restartPolicy: Never
`.trim();

    await execAsync(`echo '${podYaml.replace(/'/g, "'\\''")}' | kubectl apply -f -`, {
      shell: "powershell.exe",
    });

    setTimeout(async () => {
      try {
        await execAsync(`kubectl delete pod ${podName} -n default --ignore-not-found`, {
          shell: "powershell.exe",
        });
      } catch {
        // sessizce gec
      }
    }, 50000);

    return NextResponse.json({
      success: true,
      podName,
      durationSeconds: 45,
      message: "Demo stres pod'u başlatıldı.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bilinmeyen hata";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}