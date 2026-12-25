import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { toggleEclipse } from "@/lib/efeitos/toggle-eclipse.js";
import logoUrl from "@/assets/augustus-selo.png";
import { cn } from "@/lib/utils";

export { logoUrl };

/* ---------- Marca ---------- */

export const AUG_PATH = "M225.5 225V171H405.5V303A80.5 80.5 0 0 1 325 383.5H205A80.5 80.5 0 0 1 124.5 303V296A80.5 80.5 0 0 1 205 215.5H353.5V303A32.5 32.5 0 0 1 321 335.5H205A32.5 32.5 0 0 1 172.5 303V293A32.5 32.5 0 0 1 205 260.5H416";
export const AUG_POLY = "390,181 416,181 416,271 343,271 343,205 368,205";

/** A logo da Augustus em vetor (fita branca). `draw` desenha a fita; `cut` desenha só um pedaço (telas de erro). */
export function AugLogo({ className, draw, cut }: { className?: string; draw?: boolean; cut?: boolean }) {
  return (
    <svg viewBox="108 155 314 245" aria-hidden className={cn("aug-logo", draw && "aug-draw", cut && "aug-cut", className)}>
      <path d={AUG_PATH} />
      <polygon points={AUG_POLY} />
    </svg>
  );
}

/** Selo: a logo branca sobre o degradê, no formato da logo. `inverse` = selo branco com a logo azul (sobre o degradê). */
export function LogoMark({ size = 40, inverse = false, draw, className }: { size?: number; inverse?: boolean; draw?: boolean; className?: string }) {
  return (
    <span className={cn("aug-mark", className)} style={{ width: size, height: size, borderRadius: `${size * 0.3}px ${size * 0.075}px ${size * 0.3}px ${size * 0.3}px`, ...(inverse ? { background: "#fff", color: "var(--brand-blue)" } : {}) }}>
      <AugLogo draw={draw} className="w-[70%]" />
    </span>
  );
}

export function BrandMark({ to = "/", compact = false, className, tone = "default" }: { to?: string; compact?: boolean; className?: string; tone?: "default" | "inverse" }) {
  return (
    <Link to={to} className={cn("flex items-center gap-2.5", className)} aria-label="Artistas da Augustus Produções, início">
      <LogoMark inverse={tone === "inverse"} />
      {!compact && (
        <span className="leading-tight">
          <span className={cn("block font-poster text-[15px] font-semibold", tone === "inverse" ? "text-white" : "text-ink")}>Artistas</span>
          <span className={cn("block text-xs", tone === "inverse" ? "text-white/80" : "text-ink-soft")}>Augustus Produções</span>
        </span>
      )}
    </Link>
  );
}

/** Assinatura EFCSYS — "by: efcsys". */
export function EfcsysSignature({ className, version = false }: { className?: string; version?: boolean }) {
  const link = (
    <a href="https://www.efcsys.com" target="_blank" rel="noreferrer" className={cn("text-xs text-ink-soft hover:text-ink", className)} title="Desenvolvido por EFCsys • Todos os direitos reservados.">
      by: <b className="font-semibold">efcsys</b>
    </a>
  );
  if (!version) return link;
  // Versão logo abaixo da assinatura, para conferir se o deploy atualizou.
  return (
    <span className="flex w-fit flex-col gap-0.5">
      {link}
      <span className="tabular text-[11px] text-ink-soft/70" title="Versão do app">v{__APP_VERSION__}</span>
    </span>
  );
}

/* ---------- Estrutura de página ---------- */

export function PageHeader({ title, description, actions, back }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: ReactNode; eyebrow?: string }) {
  return (
    <header className="mb-6">
      {back && <div className="mb-2 text-sm text-ink-soft">{back}</div>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="page-title"><span className="aug-mask"><span>{title}</span></span></h1>
          {description && <p className="mt-2 max-w-2xl text-ink-soft">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** Vazio: diz o que fica aqui, por que preencher e oferece a ação. */
export function EmptyState({ title, children, actions, icon }: { title: string; children?: ReactNode; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-[10px] border border-dashed border-line bg-sheet px-6 py-10 text-center">
      {icon && <div className="mb-1 text-ink-soft">{icon}</div>}
      <p className="section-title">{title}</p>
      {children && <div className="max-w-md text-sm text-ink-soft">{children}</div>}
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}

/** Linha de resumo (rótulo à esquerda, valor à direita) para painéis. Sem números simulados. */
export function SummaryRows({ title, rows }: { title: string; rows: Array<[string, ReactNode]> }) {
  return (
    <section className="panel">
      <h2 className="section-title px-5 pt-4 pb-1">{title}</h2>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 border-t border-line px-5 py-3.5 first:border-t-0">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="tabular text-sm font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Mantido por compatibilidade: indicador simples dentro de um painel. */
export function StatCard({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode; accent?: string }) {
  return (
    <div className="panel p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="tabular mt-1 font-poster text-3xl font-semibold">{value}</p>
      {hint && <div className="mt-1 text-xs text-ink-soft">{hint}</div>}
    </div>
  );
}

/* ---------- Status ---------- */

export type StatusKind = "published" | "draft" | "hidden" | "cancelled";
const STATUS_LABEL: Record<StatusKind, string> = { published: "Publicado", draft: "Rascunho", hidden: "Oculto", cancelled: "Cancelado" };

export function Status({ kind, label }: { kind: StatusKind; label?: string }) {
  return <span className={`pi-status pi-status--${kind}`}>{label ?? STATUS_LABEL[kind]}</span>;
}

/* ---------- Ingresso ---------- */

export type Accent = "pink" | "teal" | "orange" | "violet";
const ACCENTS: Accent[] = ["pink", "teal", "orange", "violet"];

/** Cor fixa por artista (rodízio estável a partir do id). */
export function accentFor(id: string | null | undefined): Accent {
  if (!id) return "violet";
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

const TZ = "America/Sao_Paulo";
function dateParts(iso: string) {
  const allDay = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  const d = allDay ? new Date(`${iso}T12:00:00-03:00`) : new Date(iso);
  if (Number.isNaN(d.getTime())) return { day: "--", month: "", weekday: "", time: "" };
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, ...o }).format(d);
  return {
    day: fmt({ day: "2-digit" }),
    month: fmt({ month: "short" }).replace(".", ""),
    weekday: fmt({ weekday: "long" }).replace("-feira", ""),
    time: allDay ? "" : fmt({ hour: "2-digit", minute: "2-digit" }).replace(":00", "h").replace(":", "h"),
  };
}

export function Ingresso({
  start,
  end,
  title,
  place,
  artist,
  status,
  accent = "violet",
  actions,
  onSheet,
  className,
}: {
  start: string;
  end?: string | null;
  title: string;
  place?: string | null;
  artist?: string | null;
  status?: StatusKind;
  accent?: Accent;
  actions?: ReactNode;
  onSheet?: boolean;
  className?: string;
}) {
  const p = dateParts(start);
  const endTime = end && end !== start && !/^\d{4}-\d{2}-\d{2}$/.test(end) ? dateParts(end).time : "";
  const line = [p.time && endTime && endTime !== p.time ? `${p.time} às ${endTime}` : p.time, place].filter(Boolean).join(" · ");
  return (
    <div className={cn("pi-ticket", className)} data-accent={accent} data-status={status} style={onSheet ? ({ ["--notch-bg" as string]: "var(--sheet)" } as React.CSSProperties) : undefined}>
      <div className="pi-ticket__stub" aria-hidden>
        <div className="pi-ticket__day">{p.day}</div>
        <div className="pi-ticket__month">{p.month}</div>
        <div className="pi-ticket__weekday">{p.weekday}</div>
      </div>
      <div className="pi-ticket__body">
        <span className="sr-only">{`${p.day} de ${p.month}, ${p.weekday}`}</span>
        <div className="flex items-start justify-between gap-3">
          <h3 className="pi-ticket__title">{title}</h3>
          {actions && <div className="-mt-1 -mr-2 flex shrink-0 items-center">{actions}</div>}
        </div>
        {line && <p className="text-sm text-ink-soft">{line}</p>}
        {(artist || status) && (
          <div className="flex flex-wrap items-center gap-4">
            {artist && <span className="text-sm font-medium">{artist}</span>}
            {status && <Status kind={status} />}
          </div>
        )}
      </div>
    </div>
  );
}

/** Placeholder com o formato do Ingresso, para listas carregando. */
export function IngressoSkeleton({ count = 3, label = "Carregando shows" }: { count?: number; label?: string }) {
  return (
    <ul className="grid gap-3" aria-busy aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex h-[118px] overflow-hidden rounded-2xl border border-line bg-sheet">
          <span className="w-[88px] shrink-0 animate-pulse border-r border-dashed border-line bg-line/50" />
          <span className="grid flex-1 content-center gap-2.5 px-5">
            <span className="h-5 w-1/2 animate-pulse rounded bg-line" />
            <span className="h-3.5 w-2/3 animate-pulse rounded bg-line/70" />
            <span className="h-3.5 w-1/4 animate-pulse rounded bg-line/70" />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Botão só com ícone: quadrado, rótulo acessível e dica visível no hover/foco. */
export function IconButton({ label, children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} className={cn("group relative grid h-10 w-10 place-items-center rounded-md text-ink-soft transition-colors hover:bg-paper hover:text-ink disabled:opacity-50", className)} {...props}>
      {children}
      <span role="tooltip" className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-10 hidden -translate-x-1/2 rounded-md bg-ink px-2 py-1.5 text-xs font-medium whitespace-nowrap text-paper group-hover:block group-focus-visible:block">
        {label}
      </span>
    </button>
  );
}

/* ---------- Tema claro/escuro: Toggle Eclipse (efcsys-skills/efeitos-site) ---------- */

export const THEME_SCRIPT = `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export function ThemeToggle({ className }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const t = toggleEclipse(ref.current, {
      escuro: document.documentElement.classList.contains("dark"),
      onTema: (escuro) => {
        document.documentElement.classList.toggle("dark", escuro);
        try {
          localStorage.setItem("theme", escuro ? "dark" : "light");
        } catch {
          /* armazenamento indisponível */
        }
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", escuro ? "#0c0d12" : "#f4f5f8");
        window.dispatchEvent(new CustomEvent("tema", { detail: escuro }));
      },
    });
    // dois switches na tela (lateral e topo) andam juntos
    const seguir = (e: Event) => t.definir((e as CustomEvent<boolean>).detail, false);
    window.addEventListener("tema", seguir);
    return () => {
      window.removeEventListener("tema", seguir);
      t.destruir();
    };
  }, []);
  return <button ref={ref} type="button" className={cn("toggle-eclipse", className)} aria-label="Modo noturno" />;
}
