import { createFileRoute, Link } from "@tanstack/react-router";
import { EfcsysSignature, Ingresso, logoUrl } from "@/components/brand";
import { InstallAppButton } from "@/components/PwaRegister";
import { getHomeVitrine } from "@/lib/managedPublic.functions";
import { getContato } from "@/lib/config.functions";

export const Route = createFileRoute("/")({
  component: Home,
  loader: async () => ({ ...(await getHomeVitrine()), contato: (await getContato()).email }),
  head: () => ({
    meta: [
      { title: "Artistas da Augustus Produções — Plataforma de agenda de artistas" },
      {
        name: "description",
        content:
          "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos, com informações profissionais, contatos e links para redes sociais.",
      },
      { property: "og:title", content: "Artistas da Augustus Produções — Plataforma de agenda de artistas" },
      {
        property: "og:description",
        content:
          "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos.",
      },
      { property: "og:url", content: "https://agenda.efcsys.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://agenda.efcsys.com/" }],
  }),
});

type Vitrine = Awaited<ReturnType<typeof getHomeVitrine>> & { contato: string | null };

function Home() {
  const { artistas, shows, contato } = Route.useLoaderData() as Vitrine;
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <section className="pi-stage bg-stage text-white">
        <div className="pt-safe mx-auto grid max-w-6xl gap-10 px-5 pb-14 md:grid-cols-[1.1fr_1fr] md:items-center md:pb-20">
          <div className="flex flex-col gap-5">
            <header className="flex items-center justify-between py-5">
              <span className="flex items-center gap-2.5">
                <img src={logoUrl} alt="" className="h-10 w-10 rounded-[12px_3px_12px_12px]" />
                <span className="text-sm font-medium">Augustus Produções</span>
              </span>
              <Link to="/login" className="pi-ghost md:hidden">Entrar</Link>
            </header>
            <span className="pi-strip mt-6" />
            <h1 className="poster-title text-[40px] sm:text-[56px] lg:text-[68px]"><span className="aug-mask"><span>A agenda oficial dos seus artistas</span></span></h1>
            <p className="max-w-md text-lg text-white/80">Cadastre os shows, publique a agenda e mande um link só para o público acompanhar.</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/login" className="inline-flex h-12 items-center rounded-[12px_3px_12px_12px] bg-white px-5 font-medium text-[#14141a] hover:bg-white/90">Entrar na gestão</Link>
              <InstallAppButton className="h-12 border-white/25 px-4 text-white hover:border-white/60" />
            </div>
          </div>
          {shows.length > 0 && (
            <div className="aug-stagger hidden gap-3 md:grid" aria-label="Próximos shows">
              {shows.slice(0, 3).map((e, i) => (
                <Link key={e.id} to="/artistas/$slug/eventos/$eventSlug" params={{ slug: e.artistaSlug, eventSlug: e.slug }} className={["-rotate-2", "rotate-1", "-rotate-1"][i]}>
                  <Ingresso start={e.inicio} end={e.fim} title={e.titulo} place={e.local || "Local a confirmar"} artist={e.artista} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {shows.length > 0 && (
        <section className="mx-auto max-w-6xl pt-12" aria-labelledby="h-shows">
          <div className="flex items-end justify-between gap-3 px-5">
            <h2 id="h-shows" className="page-title">Próximos shows</h2>
            <span className="text-sm text-ink-soft">{shows.length} na agenda</span>
          </div>
          <ul className="aug-trilho mt-4 px-5 pb-2">
            {shows.map((e) => (
              <li key={e.id}>
                <Link to="/artistas/$slug/eventos/$eventSlug" params={{ slug: e.artistaSlug, eventSlug: e.slug }} className="aug-cartaz">
                  {e.capa ? <img src={e.capa} alt="" loading="lazy" className="aug-cartaz__foto" /> : <span className="aug-cartaz__foto bg-[image:var(--grad)]" />}
                  <span className="aug-cartaz__data"><DataCurta iso={e.inicio} /></span>
                  <span className="aug-cartaz__texto">
                    <span className="text-xs font-medium tracking-wide text-white/80 uppercase">{e.artista}</span>
                    <span className="font-poster text-[17px] leading-tight font-semibold">{e.titulo}</span>
                    {e.local && <span className="truncate text-sm text-white/80">{e.local}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {artistas.length > 0 && (
        <section className="mx-auto max-w-6xl pt-12" aria-labelledby="h-artistas">
          <h2 id="h-artistas" className="page-title px-5">Artistas</h2>
          <ul className="aug-trilho mt-4 px-5 pb-2">
            {artistas.map((a) => (
              <li key={a.slug}>
                <Link to="/artistas/$slug" params={{ slug: a.slug }} className="aug-artista">
                  <span className="aug-artista__anel">{a.foto ? <img src={a.foto} alt="" loading="lazy" className="aug-artista__foto" /> : <span className="aug-artista__foto" />}</span>
                  <span className="font-poster text-[15px] leading-tight font-semibold">{a.nome}</span>
                  {(a.genero || a.cidade) && <span className="text-xs text-ink-soft">{a.genero || a.cidade}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <main className="mx-auto grid max-w-5xl gap-10 px-5 py-14 md:grid-cols-2">
        <section>
          <h2 className="section-title">Para o administrador</h2>
          <p className="mt-2 text-ink-soft">Cada artista com perfil, fotos, contatos e agenda. Você publica só o que quiser divulgar e acompanha tudo no painel.</p>
        </section>
        <section>
          <h2 className="section-title">Para o público</h2>
          <p className="mt-2 text-ink-soft">Uma página por artista com os próximos shows, mapa, link do ingresso e botão de compartilhar, pronta para o link da bio.</p>
        </section>
      </main>

      <footer className="pb-safe border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-soft">
          <nav className="flex flex-wrap gap-5">
            <Link to="/termos" className="hover:text-ink">Termos</Link>
            <Link to="/privacidade" className="hover:text-ink">Privacidade</Link>
            {contato && <a href={`mailto:${contato}`} className="hover:text-ink">Contato: {contato}</a>}
          </nav>
          <EfcsysSignature version />
        </div>
      </footer>
    </div>
  );
}

/** "SÁB 10 JAN" no canto do cartaz. */
function DataCurta({ iso }: { iso: string }) {
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", ...o }).format(new Date(iso)).replace(".", "");
  return <><span className="block text-[11px] font-semibold tracking-wider uppercase">{f({ weekday: "short" })}</span><span className="block font-poster text-[26px] leading-none font-bold">{f({ day: "2-digit" })}</span><span className="block text-[11px] font-semibold tracking-wider uppercase">{f({ month: "short" })}</span></>;
}
