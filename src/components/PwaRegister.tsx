import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { cn } from "@/lib/utils";

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

/** Registra o service worker e avisa quando há nova versão (sem recarregar no meio de uma ação). */
export function PwaRegister() {
  const [novo, setNovo] = useState<ServiceWorker | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      emit();
    };
    const onInstalled = () => {
      deferredPrompt = null;
      emit();
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      let reloading = false;
      // na primeira instalação o SW assume o controle sem ser atualização: não recarrega
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloading || !hadController) return;
        reloading = true;
        window.location.reload();
      });
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          const promptUpdate = (worker: ServiceWorker) => setNovo(worker);
          if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const worker = reg.installing;
            worker?.addEventListener("statechange", () => {
              if (worker.state === "installed" && navigator.serviceWorker.controller) promptUpdate(worker);
            });
          });
        })
        .catch(() => undefined);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  if (!novo) return null;
  // Aviso de nova versão com a identidade do app; "Depois" volta a avisar na próxima abertura.
  return (
    <div role="dialog" aria-label="Nova versão do app" className="fixed inset-x-3 bottom-[84px] z-[70] grid gap-3 rounded-[20px_4px_20px_20px] bg-[#14141a] p-4 text-white shadow-[0_12px_32px_rgba(0,0,0,.25)] motion-safe:animate-[aug-rise_.5s_cubic-bezier(.2,.8,.2,1)_both] lg:inset-x-auto lg:right-7 lg:bottom-7 lg:w-[400px] dark:bg-[#232533]">
      <div className="flex items-center gap-3">
        <LogoMark />
        <div>
          <p className="font-poster text-[16px] font-semibold">Nova versão pronta</p>
          <p className="text-sm text-white/75">Você está na v{__APP_VERSION__}. A nova entra assim que você atualizar.</p>
        </div>
      </div>
      <div className="h-1 overflow-hidden rounded bg-white/15"><i className="block h-full bg-[image:var(--grad)] transition-[width] duration-[1600ms]" style={{ width: atualizando ? "100%" : "0%" }} /></div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => setNovo(null)} disabled={atualizando} className="h-11 rounded-[12px_3px_12px_12px] border-[1.5px] border-white/30 px-4 text-sm font-medium">Depois</button>
        <button type="button" disabled={atualizando} onClick={() => { setAtualizando(true); novo.postMessage({ type: "SKIP_WAITING" }); }} className="h-11 rounded-[12px_3px_12px_12px] bg-[var(--brand-blue)] px-4 text-sm font-semibold disabled:opacity-80">
          {atualizando ? "Atualizando…" : "Atualizar agora"}
        </button>
      </div>
    </div>
  );
}

/** Botão "Instalar app": só aparece quando o navegador permite a instalação. */
export function InstallAppButton({ className, label = "Instalar app" }: { className?: string; label?: string }) {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const update = () => setAvailable(!!deferredPrompt);
    update();
    listeners.add(update);
    return () => void listeners.delete(update);
  }, []);
  if (!available) return null;
  return (
    <button
      type="button"
      onClick={async () => {
        if (!deferredPrompt) return;
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice.catch(() => undefined);
        deferredPrompt = null;
        emit();
      }}
      className={cn("inline-flex h-10 items-center gap-2 rounded-md border border-line px-3 text-sm font-medium text-ink transition-colors hover:border-ink-soft", className)}
    >
      <Download className="h-3.5 w-3.5" /> {label}
    </button>
  );
}
