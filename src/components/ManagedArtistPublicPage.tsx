import { ErrorScreen } from "@/components/ErrorScreen";
import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarDays, Copy, ExternalLink, MapPin, Play, Share2, Ticket } from "lucide-react";
import { toast } from "sonner";
import { EfcsysSignature, Ingresso, accentFor, logoUrl } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { shareTargets, socialLinks } from "@/lib/share";

export type PublicManagedArtist = {
  id: string;
  artist_name: string;
  slug: string;
  bio: string | null;
  genre: string | null;
  city: string | null;
  state: string | null;
  phone: string | null;
  whatsapp: string | null;
  contact_email: string | null;
  show_booking_contact: boolean;
  instagram: string | null;
  spotify: string | null;
  youtube: string | null;
  tiktok: string | null;
  sua_musica: string | null;
  twitter: string | null;
  soundcloud: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  cover_mobile_url?: string | null;
};

export type PublicManagedEvent = {
  id: string;
  title: string;
  slug: string;
  banner_url: string | null;
  starts_at: string;
  ends_at: string | null;
  venue: string | null;
  city: string | null;
  state: string | null;
  address: string | null;
  maps_url: string | null;
  ticket_url: string | null;
  description: string | null;
  status: string;
};

export type PublicManagedMedia = {
  id: string;
  kind: string;
  display_url: string | null;
  caption: string | null;
};

/** O show já passou: terminou (ou, sem horário de fim, começou há mais de 6 horas). */
export function jaPassou(event: Pick<PublicManagedEvent, "starts_at" | "ends_at">, agora = Date.now()) {
  const fim = event.ends_at ? new Date(event.ends_at).getTime() : new Date(event.starts_at).getTime() + 6 * 3600_000;
  return Number.isFinite(fim) && fim < agora;
}
const mesDe = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(new Date(iso)); // "2027-01"
const nomeMes = (chave: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${chave}-15T12:00:00Z`)).replace(/^./, (c) => c.toUpperCase());
/** "É hoje", "Amanhã", "Faltam 5 dias" (pelo dia em São Paulo). */
function faltam(iso: string) {
  const dia = (d: Date) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d));
  const n = Math.round((dia(new Date(iso)) - dia(new Date())) / 86400_000);
  return n <= 0 ? "É hoje" : n === 1 ? "Amanhã" : `Faltam ${n} dias`;
}
const selectCls = "h-11 rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";

export function ManagedArtistPublicPage({ artist, events, media }: { artist: PublicManagedArtist | null; events: PublicManagedEvent[]; media: PublicManagedMedia[] }) {
  const [month, setMonth] = useState("all");
  // "Próximos shows" só leva o que ainda vai acontecer; o filtro mostra só os meses que têm show
  const proximos = useMemo(() => events.filter((event) => !Number.isNaN(new Date(event.starts_at).getTime()) && !jaPassou(event)), [events]);
  const meses = useMemo(() => Array.from(new Set(proximos.map((event) => mesDe(event.starts_at)))), [proximos]);
  const filtered = useMemo(() => proximos.filter((event) => month === "all" || mesDe(event.starts_at) === month), [proximos, month]);
  const destaque = month === "all" ? filtered.find((event) => event.status !== "cancelled") : undefined;
  const resto = destaque ? filtered.filter((event) => event !== destaque) : filtered;

  if (!artist) return <NotFound />;
  const location = [artist.city, artist.state].filter(Boolean).join(" · ");
  const bookingHref = artist.whatsapp ? `https://wa.me/${normalizePhone(artist.whatsapp)}` : artist.contact_email ? `mailto:${artist.contact_email}` : artist.phone ? `tel:${artist.phone.replace(/[^\d+]/g, "")}` : null;
  const socials = socialLinks({ ...artist, whatsapp: null });
  if (artist.sua_musica) socials.push({ label: "Sua Música", href: normalizeUrl(artist.sua_musica) });

  const shareAgenda = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: `Agenda de ${artist.artist_name}`, text: `Confira a agenda de ${artist.artist_name}`, url }); return; }
      catch { return; }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link da agenda copiado.");
  };

  const accent = accentFor(artist.id);
  // Capa do computador e capa do celular; cada uma cai na outra (e na foto do perfil) se faltar.
  const desktopPhoto = artist.cover_url || artist.cover_mobile_url || artist.avatar_url;
  const mobilePhoto = artist.cover_mobile_url || artist.cover_url || artist.avatar_url;
  const photo = desktopPhoto || mobilePhoto;
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className={`pi-stage relative isolate overflow-hidden bg-stage text-white ${photo ? "min-h-[560px] md:min-h-[600px]" : ""}`}>
        {photo && <HeroPhoto desktop={desktopPhoto} mobile={mobilePhoto} alt={`Foto de ${artist.artist_name}`} />}
        <div className={`pt-safe mx-auto flex w-full flex-col gap-4 px-5 pb-10 sm:px-10 ${photo ? "min-h-[560px] max-w-6xl md:min-h-[600px]" : "min-h-[340px] max-w-[880px] sm:!px-6"}`}>
          <div className="flex items-center justify-between py-5">
            <Link to="/" aria-label="Augustus Produções"><img src={logoUrl} alt="" className="h-9 w-9 rounded-[11px_3px_11px_11px] bg-white" /></Link>
            <button type="button" onClick={shareAgenda} className="pi-ghost"><Share2 className="h-[18px] w-[18px]" /> Compartilhar</button>
          </div>
          <span className="pi-strip mt-auto" />
          {(artist.genre || location) && <p className="text-sm text-white/80">{[artist.genre, location].filter(Boolean).join(" · ")}</p>}
          <h1 className="poster-title max-w-[14ch] text-[42px] break-words drop-shadow-[0_2px_12px_rgba(12,13,18,0.6)] sm:text-[64px] lg:text-[80px]">{artist.artist_name}</h1>
          <div className="flex flex-wrap gap-2">
            {bookingHref && artist.show_booking_contact && <a href={bookingHref} target={bookingHref.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="inline-flex h-11 items-center rounded-[12px_3px_12px_12px] bg-white px-4 text-sm font-medium text-[#14141a] hover:bg-white/90">Contratar para show</a>}
            {socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="pi-ghost h-11">{social.label}</a>)}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[880px] gap-12 px-4 py-10 sm:px-6">
        {artist.bio && <p className="max-w-[65ch] text-lg leading-relaxed whitespace-pre-line">{artist.bio}</p>}

        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <h2 className="page-title">Próximos shows</h2>
            {meses.length > 1 && <label className="grid gap-2 text-sm font-medium">Mês<select value={month} onChange={(event) => setMonth(event.target.value)} className={selectCls}><option value="all">Todos</option>{meses.map((m) => <option key={m} value={m}>{nomeMes(m)}</option>)}</select></label>}
          </div>
          {destaque && (
            <Link to="/artistas/$slug/eventos/$eventSlug" params={{ slug: artist.slug, eventSlug: destaque.slug }} className="aug-proximo mb-6 block" aria-label={`Próximo show: ${destaque.title}`}>
              <span className="aug-proximo__selo">Próximo show · {faltam(destaque.starts_at)}</span>
              <Ingresso start={destaque.starts_at} end={destaque.ends_at} title={destaque.title} place={[destaque.venue, [destaque.city, destaque.state].filter(Boolean).join(" – ")].filter(Boolean).join(", ") || "Local a confirmar"} accent={accent} className="aug-proximo__ingresso" />
            </Link>
          )}
          {filtered.length === 0 ? (
            <div className="grid justify-items-center gap-2 rounded-[10px] border border-dashed border-line bg-sheet px-6 py-10 text-center">
              <CalendarDays className="h-6 w-6 text-ink-soft" />
              <p className="section-title">{proximos.length ? "Nenhum show neste mês" : "Nenhum show marcado por enquanto"}</p>
              <p className="text-sm text-ink-soft">Volte em breve ou compartilhe a página para acompanhar a agenda.</p>
              {month !== "all" && <button type="button" onClick={() => setMonth("all")} className="mt-2 h-10 rounded-md border border-line px-4 text-sm font-medium hover:border-ink-soft">Ver todos os meses</button>}
            </div>
          ) : resto.length > 0 && (
            <ul className="aug-revela grid gap-3">
              {resto.map((event) => (
                <li key={event.id}>
                  <Link to="/artistas/$slug/eventos/$eventSlug" params={{ slug: artist.slug, eventSlug: event.slug }} className="block rounded-2xl hover:[&>.pi-ticket]:border-ink-soft">
                    <Ingresso start={event.starts_at} end={event.ends_at} title={event.title} place={[event.venue, [event.city, event.state].filter(Boolean).join(" – ")].filter(Boolean).join(", ") || "Local a confirmar"} accent={accent} status={event.status === "cancelled" ? "cancelled" : undefined} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {media.length > 0 && <section><h2 className="page-title mb-4">Fotos e vídeos</h2><div className="grid grid-cols-2 gap-2 md:grid-cols-3">{media.map((item) => item.display_url && (item.kind === "video" ? <a key={item.id} href={item.display_url} target="_blank" rel="noreferrer" className="flex aspect-square flex-col items-center justify-center gap-3 rounded-[10px] border border-line bg-sheet text-sm font-medium hover:border-ink-soft"><span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-paper"><Play className="h-5 w-5" /></span>Assistir vídeo</a> : <figure key={item.id}><img src={item.display_url} alt={item.caption || `Foto de ${artist.artist_name}`} loading="lazy" className="aspect-square w-full rounded-[10px] object-cover" />{item.caption && <figcaption className="mt-1.5 text-xs text-ink-soft">{item.caption}</figcaption>}</figure>))}</div></section>}

        <PublicFooter />
      </main>
    </div>
  );
}

function PublicFooter() {
  return (
    <footer className="pb-safe flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-ink-soft">
      <span>Agenda publicada pela Augustus Produções</span>
      <EfcsysSignature />
    </footer>
  );
}

export function ManagedEventPublicPage({ artist, event }: { artist: PublicManagedArtist | null; event: PublicManagedEvent | null }) {
  if (!artist || !event) return <NotFound />;
  const url = typeof window === "undefined" ? `https://agenda.efcsys.com/artistas/${artist.slug}/eventos/${event.slug}` : window.location.href;
  const copy = async () => { await navigator.clipboard.writeText(window.location.href); toast.success("Link do evento copiado."); };
  const when = formatWhen(event.starts_at, event.ends_at);
  const passou = jaPassou(event);
  return <div className="min-h-dvh bg-paper text-ink">
    <header className="pi-stage relative isolate overflow-hidden bg-stage text-white">
      {(event.banner_url || artist.cover_url) && <img src={event.banner_url || artist.cover_url || ""} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />}
      <div className="pt-safe mx-auto flex min-h-[360px] max-w-[880px] flex-col gap-4 px-5 pb-10 sm:px-6">
        <div className="flex items-center justify-between py-5">
          <Link to="/" aria-label="Augustus Produções"><img src={logoUrl} alt="" className="h-9 w-9 rounded-[11px_3px_11px_11px] bg-white" /></Link>
          <Link to="/artistas/$slug" params={{ slug: artist.slug }} className="pi-ghost">{artist.avatar_url && <img src={artist.avatar_url} alt="" className="h-6 w-6 rounded-full object-cover" />}{artist.artist_name}</Link>
        </div>
        <span className="pi-strip mt-auto" />
        <p className="text-sm text-white/80 first-letter:uppercase">{when}</p>
        <h1 className="poster-title text-[36px] break-words sm:text-[60px]">{event.title}</h1>
        {event.status === "cancelled" ? <span className="pi-status w-fit text-white">Show cancelado</span>
          : passou && <span className="pi-status w-fit text-white/90">Este show já aconteceu</span>}
      </div>
    </header>
    <main className="mx-auto grid max-w-[880px] gap-10 px-4 py-10 sm:px-6">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <dl className="panel divide-y divide-line">
            <div className="flex gap-3 px-5 py-4"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-violet" /><div><dt className="text-sm text-ink-soft">Onde</dt><dd>{[event.venue, event.address, [event.city, event.state].filter(Boolean).join(" – ")].filter(Boolean).join(" · ") || "Local a confirmar"}</dd></div></div>
            <div className="flex gap-3 px-5 py-4"><CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-violet" /><div><dt className="text-sm text-ink-soft">Quando</dt><dd className="first-letter:uppercase">{when}</dd></div></div>
          </dl>
          {event.description && <p className="max-w-[65ch] text-lg leading-relaxed whitespace-pre-line">{event.description}</p>}
        </div>
        <aside className="grid content-start gap-2 md:sticky md:top-6">
          {passou && <Link to="/artistas/$slug" params={{ slug: artist.slug }} className="inline-flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-base font-medium text-primary-foreground hover:bg-violet"><CalendarDays className="h-5 w-5" /> Ver os próximos shows</Link>}
          {event.ticket_url && event.status !== "cancelled" && !passou && <a href={event.ticket_url} target="_blank" rel="noreferrer" className="inline-flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-base font-medium text-primary-foreground hover:bg-violet"><Ticket className="h-5 w-5" /> Comprar ingresso</a>}
          {event.maps_url && <a href={event.maps_url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-sheet text-sm font-medium hover:border-ink-soft"><MapPin className="h-[18px] w-[18px]" /> Abrir no mapa</a>}
          <button type="button" onClick={copy} className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-sheet text-sm font-medium hover:border-ink-soft"><Copy className="h-[18px] w-[18px]" /> Copiar link do show</button>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">{shareTargets(url, `Confira ${event.title}, de ${artist.artist_name}:`).map((target) => <a key={target.label} href={target.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-violet hover:underline">{target.label}<ExternalLink className="h-3.5 w-3.5" /></a>)}</div>
        </aside>
      </div>
      <PublicFooter />
    </main>
  </div>;
}

function NotFound() { return <ErrorScreen kind="unpublished" />; }
function normalizePhone(value: string) { const digits = value.replace(/\D/g, ""); return digits.length <= 11 ? `55${digits}` : digits; }
function normalizeUrl(value: string) { return /^https?:\/\//i.test(value) ? value : `https://${value}`; }
const TZ = "America/Sao_Paulo";
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
const hour = (d: Date) => new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(d).replace(":00", "h").replace(":", "h");
/** "sábado, 28 de novembro de 2026, das 21h às 01h (domingo, 29)" */
function formatWhen(startIso: string, endIso?: string | null) {
  const start = new Date(startIso);
  const date = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, dateStyle: "full" }).format(start);
  const end = endIso ? new Date(endIso) : null;
  if (!end || Number.isNaN(end.getTime()) || end <= start) return `${date}, às ${hour(start)}`;
  const nextDay = dayKey(end) !== dayKey(start)
    ? ` (${new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, weekday: "long", day: "numeric" }).format(end).replace("-feira", "")})`
    : "";
  return `${date}, das ${hour(start)} às ${hour(end)}${nextDay}`;
}
/**
 * Foto do topo da página do artista: ocupa o cartaz inteiro. O celular (até 767 px)
 * recebe a capa do celular, foto em pé; o computador, a capa deitada.
 */
function HeroPhoto({ desktop, mobile, alt }: { desktop: string | null; mobile: string | null; alt: string }) {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      <picture>
        {mobile && <source media="(max-width: 767px)" srcSet={mobile} />}
        <img src={desktop || mobile || ""} alt={alt} className="absolute inset-0 h-full w-full object-cover object-[50%_20%] md:object-[72%_25%]" />
      </picture>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--stage)_0%,rgba(12,13,18,0.7)_32%,rgba(12,13,18,0)_65%)] md:bg-[linear-gradient(to_right,var(--stage)_0%,rgba(12,13,18,0.65)_35%,rgba(12,13,18,0)_62%)]" />
    </div>
  );
}
