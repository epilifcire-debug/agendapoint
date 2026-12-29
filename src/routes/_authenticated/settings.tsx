import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { CheckCircle2, XCircle, RefreshCw, Unplug, Calendar as CalIcon, Instagram, Youtube, Music2, ExternalLink } from "lucide-react";
import { getMyProfile } from "@/lib/profile.functions";
import { amIAdmin } from "@/lib/admin.functions";
import {
  disconnectGoogleCalendar,
  isGoogleCalendarConnected,
  startGoogleCalendarConnect,
} from "@/lib/googleCalendar.functions";
import { connectAppUser } from "@/lib/googleConnectClient";
import { PageHeader } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { InstallAppButton } from "@/components/PwaRegister";
import { GOOGLE_ENABLED } from "@/lib/features";
import { updateOwnWhatsapp } from "@/lib/adminAccounts.functions";
import { getContato, setContato } from "@/lib/config.functions";
import { maskPhone } from "@/lib/text";
import { supabase } from "@/integrations/supabase/client";


export const Route = createFileRoute("/_authenticated/settings")({
  component: SettingsPage,
  head: () => ({
    meta: [
      { title: "Configurações — Artistas da Augustus Produções" },
      { name: "description", content: "Status das suas conexões e integrações na plataforma Artistas da Augustus Produções." },
      { property: "og:title", content: "Configurações — Artistas da Augustus Produções" },
      { property: "og:description", content: "Conexões e configurações da plataforma Artistas da Augustus Produções." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function SettingsPage() {
  const qc = useQueryClient();
  const profileFn = useServerFn(getMyProfile);
  const connectedFn = useServerFn(isGoogleCalendarConnected);
  const startFn = useServerFn(startGoogleCalendarConnect);
  const disconnectFn = useServerFn(disconnectGoogleCalendar);

  const profile = useQuery({ queryKey: ["profile"], queryFn: () => profileFn() });
  const connected = useQuery({ queryKey: ["gcal-connected"], queryFn: () => connectedFn(), enabled: GOOGLE_ENABLED });
  const adminFn = useServerFn(amIAdmin);
  const admin = useQuery({ queryKey: ["am-i-admin"], queryFn: () => adminFn() });
  const isAdmin = admin.data?.isAdmin === true;
  const isMaster = admin.data?.isMaster === true;
  const [calendarConsent, setCalendarConsent] = useState(false);

  const connectMut = useMutation({
    mutationFn: async (openMode: "popup" | "tab" = "popup") => {
      if (!calendarConsent) throw new Error("Confirme a leitura do aviso antes de continuar.");
      const action = connected.data?.connected ? "reauthorize" : "connect";
      const result = await connectAppUser({
        connectorId: "google_calendar",
        openMode,
        start: (targetOrigin) => startFn({ data: { targetOrigin, action, consent: true } }),
        verify: async () => (await connectedFn()).connected,
      });
      if (!result.success) throw new Error(result.error ?? "Falha na conexão");
    },
    onSuccess: () => {
      toast.success("Google Calendar conectado!");
      setCalendarConsent(false);
      qc.invalidateQueries({ queryKey: ["gcal-connected"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const disconnectMut = useMutation({
    mutationFn: () => disconnectFn(),
    onSuccess: () => {
      toast.success("Desconectado.");
      qc.invalidateQueries({ queryKey: ["gcal-connected"] });
    },
    onError: (e: Error) => toast.error(`Não foi possível revogar a conexão: ${e.message}`),
  });


  return (
    <div>
      <PageHeader title="Configurações" />
      {GOOGLE_ENABLED && connected.data?.needsReconnect && (
        <p role="status" className="mb-4 max-w-3xl rounded-[10px] border border-orange/40 bg-sheet px-4 py-3 text-sm">
          <span className="pi-status pi-status--draft mr-2">Atenção</span>A conexão antiga com o Google Calendar precisa ser refeita nesta versão. Marque o aviso e conecte de novo.
        </p>
      )}

      <section className="panel max-w-3xl divide-y divide-line">
        {GOOGLE_ENABLED && <div className="grid gap-4 px-5 py-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[220px] flex-1">
              <h2 className="font-medium">Google Calendar</h2>
              <p className="text-sm text-ink-soft">Traz os shows do calendário do Google para a agenda. Opcional.</p>
            </div>
            <StatusPill ok={!!connected.data?.connected} okText="Conectado" offText="Não conectado" />
          </div>
          {!connected.data?.connected && (
            <label className="flex items-start gap-3 rounded-md border border-line p-3 text-sm text-ink-soft">
              <input type="checkbox" checked={calendarConsent} onChange={(event) => setCalendarConsent(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--violet)]" />
              <span>
                Ao conectar, o app acessa o calendário principal só para sincronizar e divulgar os eventos marcados como shows. Dá para desconectar quando quiser. Li os{" "}
                <Link to="/termos" className="font-medium text-violet underline">Termos</Link> e a{" "}
                <Link to="/privacidade" className="font-medium text-violet underline">Política de Privacidade</Link>.
              </span>
            </label>
          )}
          <div className="flex flex-wrap gap-2">
            {connected.data?.connected ? (
              <>
                <Button variant="outline" onClick={() => { setCalendarConsent(true); connectMut.mutate("popup"); }} disabled={connectMut.isPending}><RefreshCw /> Reautorizar Google</Button>
                <Button variant="ghost" className="text-pink-ink" disabled={disconnectMut.isPending} onClick={() => { if (window.confirm("Desconectar o Google Calendar? Os shows vindos do Google deixam de aparecer na agenda.")) disconnectMut.mutate(); }}><Unplug /> Desconectar Google</Button>
              </>
            ) : (
              <>
                <Button onClick={() => connectMut.mutate("popup")} disabled={connectMut.isPending}><CalIcon /> {connectMut.isPending ? "Abrindo o Google…" : "Conectar Google"}</Button>
                <Button variant="ghost" onClick={() => connectMut.mutate("tab")} disabled={connectMut.isPending}><ExternalLink /> Conectar em nova aba</Button>
              </>
            )}
          </div>
        </div>}

        <WhatsappRecuperacao />

        <div className="flex flex-wrap items-center gap-3 px-5 py-5">
          <div className="min-w-[220px] flex-1">
            <h2 className="font-medium">Instalar no celular</h2>
            <p className="text-sm text-ink-soft">Abre a agenda como app, sem precisar do navegador. Se o botão não aparecer, use “Adicionar à tela inicial” no menu do navegador.</p>
          </div>
          <InstallAppButton label="Instalar app" />
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div>
            <h2 className="font-medium">Versão do app</h2>
            <p className="text-sm text-ink-soft">Se mudar depois de uma atualização, o app já está na versão nova.</p>
          </div>
          <span className="tabular rounded-md border border-line px-2.5 py-1 text-sm font-medium">v{__APP_VERSION__}</span>
        </div>
      </section>

      {isMaster && <ContatoApp />}

      {isMaster && <div className="panel mt-8 flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
        <div><h2 className="font-medium">Usuários</h2><p className="text-sm text-ink-soft">Crie, bloqueie ou exclua contas de Produtor e Augustus.</p></div>
        <Button asChild variant="outline"><Link to="/usuarios">Abrir Usuários</Link></Button>
      </div>}
    </div>
  );
}

const rotaLogada = getRouteApi("/_authenticated");

/** WhatsApp da conta: é por ele que chega o código de "Esqueci a senha" (contas sem duas etapas). */
function WhatsappRecuperacao() {
  const saveFn = useServerFn(updateOwnWhatsapp);
  const { user } = rotaLogada.useRouteContext();
  const [valor, setValor] = useState(() => maskPhone(String(user.user_metadata?.whatsapp ?? "")));
  const salvar = useMutation({
    mutationFn: () => saveFn({ data: { whatsapp: valor } }),
    onSuccess: async (r) => { await supabase.auth.refreshSession(); toast.success(r.whatsapp ? "WhatsApp salvo. O código de recuperar a senha chega nele." : "WhatsApp removido."); },
    onError: (e: Error) => toast.error(e.message.startsWith("[") ? "Confira o número e tente de novo." : e.message),
  });
  return (
    <form className="grid gap-3 px-5 py-5" onSubmit={(e) => { e.preventDefault(); salvar.mutate(); }}>
      <div>
        <h2 className="font-medium">WhatsApp para recuperar a senha</h2>
        <p className="text-sm text-ink-soft">Se esquecer a senha, o código de 6 números chega neste número. Com as duas etapas ativas, você recupera pelo Google Authenticator. O número não aparece em nenhuma página pública.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="min-w-[200px] flex-1"><span className="sr-only">WhatsApp</span>
          <input inputMode="tel" autoComplete="tel" placeholder="(00)00000-0000" value={valor} onChange={(e) => setValor(maskPhone(e.target.value))}
            className="h-11 w-full rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20" />
        </label>
        <Button type="submit" variant="outline" disabled={salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar"}</Button>
      </div>
    </form>
  );
}

/** Só o Master: e-mail de contato que aparece no início, nos Termos e na Privacidade. */
function ContatoApp() {
  const getFn = useServerFn(getContato);
  const setFn = useServerFn(setContato);
  const atual = useQuery({ queryKey: ["contato-app"], queryFn: () => getFn() });
  const [valor, setValor] = useState<string | null>(null);
  const mostrado = valor ?? atual.data?.email ?? "";
  const salvar = useMutation({
    mutationFn: () => setFn({ data: { email: mostrado } }),
    onSuccess: (r) => { setValor(null); atual.refetch(); toast.success(r.email ? "E-mail de contato salvo." : "Contato removido das páginas públicas."); },
    onError: (e: Error) => toast.error(e.message.startsWith("[") ? "Confira o e-mail e tente de novo." : e.message),
  });
  return (
    <form className="panel mt-8 grid max-w-3xl gap-3 px-5 py-5" onSubmit={(e) => { e.preventDefault(); salvar.mutate(); }}>
      <div>
        <h2 className="font-medium">E-mail de contato do app</h2>
        <p className="text-sm text-ink-soft">Aparece no rodapé do início e nos Termos e na Privacidade, para pedidos e dúvidas. Deixe vazio para tirar o contato do rodapé.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="min-w-[220px] flex-1"><span className="sr-only">E-mail de contato</span>
          <input type="email" autoComplete="email" placeholder="contato@empresa.com" value={mostrado} disabled={atual.isLoading} onChange={(e) => setValor(e.target.value)}
            className="h-11 w-full rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20" />
        </label>
        <Button type="submit" variant="outline" disabled={salvar.isPending || atual.isLoading}>{salvar.isPending ? "Salvando…" : "Salvar"}</Button>
      </div>
    </form>
  );
}

function StatusPill({ ok, okText, offText }: { ok: boolean; okText: string; offText: string }) {
  return <span className={`pi-status ${ok ? "pi-status--published" : "pi-status--hidden"}`}>{ok ? okText : offText}</span>;
}
