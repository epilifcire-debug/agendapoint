import type { ReactNode } from "react";
import { EfcsysSignature, logoUrl } from "@/components/brand";

/**
 * Tela de erro do Agenda Point: o cartaz escuro da página pública com um
 * "ingresso inválido" — o código do erro vai no canhoto, no lugar da data.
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
  return (
    <main className="pi-stage flex min-h-dvh flex-col bg-stage text-white">
      <div className="pt-safe mx-auto grid w-full max-w-6xl flex-1 content-center gap-10 px-5 py-10 md:grid-cols-[1.15fr_1fr] md:items-center">
        <div className="flex flex-col gap-5">
          <a href="/" className="mb-6 flex w-fit items-center gap-2.5" aria-label="Agenda Point do Ingresso, início">
            <img src={logoUrl} alt="" width={40} height={40} className="h-10 w-10 rounded-full bg-white" />
            <span className="text-sm font-medium">Point do Ingresso</span>
          </a>
          <span className="pi-strip" />
          <h1 className="poster-title text-[52px] sm:text-[72px] lg:text-[88px]">{c.title}</h1>
          <p className="max-w-md text-lg text-[#c9c1dd]">{c.text}</p>
          <div className="flex flex-wrap gap-2">
            {actions ?? (
              <a href="/" className="inline-flex h-12 items-center rounded-md bg-white px-5 font-medium text-[#1e0b3f] hover:bg-[#f3f0fa]">
                Voltar ao início
              </a>
            )}
          </div>
          {detail && (
            <details className="max-w-md text-sm text-[#c9c1dd]">
              <summary className="cursor-pointer select-none hover:text-white">Detalhes para o suporte</summary>
              <code className="mt-2 block overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-white/15 bg-white/5 p-3 text-xs">{detail}</code>
            </details>
          )}
        </div>

        <div className="mx-auto w-full max-w-[420px] -rotate-2" aria-hidden>
          <div className="pi-ticket" style={{ ["--notch-bg" as string]: "var(--stage)" }}>
            <div className="pi-ticket__stub" style={{ color: kind === "error" ? "#ffb869" : "#ff86b0" }}>
              <div className="pi-ticket__day">{c.code}</div>
              <div className="pi-ticket__month">{c.label}</div>
            </div>
            <div className="pi-ticket__body">
              <div className="pi-ticket__title">{c.ticket}</div>
              <div className="text-sm text-[var(--ink-soft)]">{c.note}</div>
              <div className="mt-2 w-fit rotate-[-4deg] rounded-sm border-2 border-[#ff86b0] px-2 py-0.5 font-[family-name:var(--font-poster)] text-base font-bold uppercase tracking-wide text-[#ff86b0]">
                {c.stamp}
              </div>
            </div>
          </div>
        </div>
      </div>
      <footer className="mx-auto w-full max-w-6xl px-5 pb-6">
        <EfcsysSignature className="text-[#c9c1dd] hover:text-white" />
      </footer>
    </main>
  );
}
