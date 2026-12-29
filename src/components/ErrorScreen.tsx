import { useEffect, type ReactNode } from "react";
import { AugLogo, EfcsysSignature, LogoMark } from "@/components/brand";

/**
 * Tela de erro do Artistas da Augustus: fundo noturno e a fita da logo desenhada pela metade,
 * como um caminho que parou no meio. O código do erro fica acima do título.
 * Usada no 404, no erro de carregamento e nas páginas públicas não publicadas.
 */
export type ErrorKind = "not-found" | "unpublished" | "error" | "link";

const COPY: Record<ErrorKind, { code: string; label: string; title: string; text: string; ticket: string; note: string; stamp: string }> = {
  "not-found": {
    code: "404",
    label: "Erro",
    title: "Esta página saiu da agenda",
    text: "O endereço não existe ou foi removido. Confira o link ou volte ao início.",
    ticket: "Página não encontrada",
    note: "Ingresso sem show",
    stamp: "Inválido",
  },
  unpublished: {
    code: "404",
    label: "Erro",
    title: "Esta página ainda não está no ar",
    text: "O artista ou o show não foi publicado, ou o endereço mudou. Confira o link com quem enviou.",
    ticket: "Página não publicada",
    note: "Show fora da agenda pública",
    stamp: "Não publicado",
  },
  link: {
    code: "404",
    label: "Erro",
    title: "Este link de agenda não vale mais",
    text: "O link foi desativado ou não foi copiado inteiro. Peça um novo link a quem compartilhou a agenda.",
    ticket: "Link não encontrado",
    note: "Agenda compartilhada",
    stamp: "Expirado",
  },
  error: {
    code: "500",
    label: "Erro",
    title: "Esta página não carregou",
    text: "Algo falhou do nosso lado. Tente de novo em instantes; se continuar, avise o administrador.",
    ticket: "Falha ao carregar",
    note: "Nada foi perdido",
    stamp: "Interrompido",
  },
};

export function ErrorScreen({
  kind = "not-found",
  actions,
  detail,
}: {
  kind?: ErrorKind;
  actions?: ReactNode;
  /** Mensagem técnica, mostrada recolhida para quem for reportar o erro. */
  detail?: string;
}) {
  const c = COPY[kind];
  useEffect(() => { window.__augSplashFim?.(true); }, []);
  return (
    <main className="pi-stage flex min-h-dvh flex-col text-white" style={{ backgroundImage: "none", backgroundColor: "#0c0d12" }}>
      <div className="pt-safe mx-auto grid w-full max-w-6xl flex-1 content-center gap-10 px-5 py-10 md:grid-cols-[1.15fr_1fr] md:items-center">
        <div className="flex flex-col gap-5">
          <a href="/" className="mb-4 flex w-fit items-center gap-2.5" aria-label="Artistas da Augustus Produções, início">
            <LogoMark />
            <span className="text-sm font-medium">Augustus Produções</span>
          </a>
          <p className="text-sm text-white/70">{c.label} {c.code} · {c.ticket}</p>
          <h1 className="poster-title text-[36px] sm:text-[48px] lg:text-[56px]"><span className="aug-mask"><span>{c.title}</span></span></h1>
          <p className="max-w-md text-lg text-white/80">{c.text}</p>
          <div className="flex flex-wrap gap-2">
            {actions ?? (
              <a href="/" className="inline-flex h-12 items-center rounded-[12px_3px_12px_12px] bg-[var(--brand-blue)] px-5 font-medium text-white hover:brightness-110">
                Voltar ao início
              </a>
            )}
          </div>
          {detail && (
            <details className="max-w-md text-sm text-white/75">
              <summary className="cursor-pointer select-none hover:text-white">Detalhes para o suporte</summary>
              <code className="mt-2 block overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-white/15 bg-white/5 p-3 text-xs">{detail}</code>
            </details>
          )}
        </div>
        <div className="mx-auto w-full max-w-[200px] md:max-w-[360px]" aria-hidden>
          <AugLogo cut className="w-full text-white" />
          <p className="mt-6 text-center text-sm text-white/60">{c.note}</p>
        </div>
      </div>
      <footer className="mx-auto w-full max-w-6xl px-5 pb-6">
        <EfcsysSignature version className="text-white/70 hover:text-white" />
      </footer>
    </main>
  );
}
