import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { Copy, KeyRound, MessageCircle, Plus, Search, ShieldCheck, ShieldOff, ShieldX, Trash2, X } from "lucide-react";
import { duasEtapas } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { EmptyState, IconButton, PageHeader } from "@/components/brand";
import { amIAdmin } from "@/lib/admin.functions";
import {
  createAdminAccount,
  deleteAdminAccount,
  listAdminAccounts,
  setAdminAccountActive,
  resetAdminAccountPassword,
  type AccountKind,
} from "@/lib/adminAccounts.functions";
import { maskPhone } from "@/lib/text";

export const Route = createFileRoute("/_authenticated/usuarios")({
  component: UsersPage,
  head: () => ({ meta: [{ title: "Usuários — Artistas da Augustus Produções" }] }),
});

const KIND_LABEL: Record<AccountKind, string> = {
  master: "Administrador Master",
  producer: "Administrador Produtor",
  point: "Administrador Augustus",
  admin: "Administrador (antigo)",
};
const KIND_BG: Record<AccountKind, string> = { master: "bg-ink", producer: "bg-violet", point: "bg-teal-ink", admin: "bg-ink-soft" };

type Account = Awaited<ReturnType<typeof listAdminAccounts>>[number];
const label = (a: Pick<Account, "name" | "username" | "email">) => a.name || a.username || a.email;
const field = "block h-11 w-full min-w-0 rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";
const when = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)) : "Nunca entrou";

/** Tela de Usuários: só o Administrador Master vê e gerencia as contas. */
function UsersPage() {
  const qc = useQueryClient();
  const meFn = useServerFn(amIAdmin);
  const me = useQuery({ queryKey: ["am-i-admin"], queryFn: () => meFn() });
  const isMaster = me.data?.isMaster === true;
  const listFn = useServerFn(listAdminAccounts);
  const accounts = useQuery({ queryKey: ["admin-accounts"], queryFn: () => listFn(), enabled: isMaster });
  const activeFn = useServerFn(setAdminAccountActive);
  const passwordFn = useServerFn(resetAdminAccountPassword);
  const deleteFn = useServerFn(deleteAdminAccount);

  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | AccountKind>("all");
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState<Account | null>(null);
  const [zapReset, setZapReset] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [deleting, setDeleting] = useState<Account | null>(null);
  const resumo2fa = useQuery({ queryKey: ["duas-etapas"], queryFn: () => duasEtapas.resumo(), enabled: isMaster });
  const cadastrados = resumo2fa.data?.cadastrados ?? [];
  const zerar = useMutation({
    mutationFn: (a: Account) => duasEtapas.zerar(a.id),
    onSuccess: (_d, a) => { toast.success(`Duas etapas de ${label(a)} zeradas. A pessoa cadastra o celular de novo no próximo login.`); resumo2fa.refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-accounts"] }); qc.invalidateQueries({ queryKey: ["admin-stats"] }); };
  const toggle = useMutation({ mutationFn: (item: { id: string; active: boolean }) => activeFn({ data: item }), onSuccess: (_d, v) => { toast.success(v.active ? "Acesso liberado." : "Acesso bloqueado."); refresh(); }, onError: (e: Error) => toast.error(e.message) });
  const reset = useMutation({
    mutationFn: () => passwordFn({ data: { id: resetting!.id, whatsapp: zapReset } }),
    onSuccess: (r) => { setResultado({ nome: label(resetting!), ...r }); setResetting(null); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => { toast.success(`Conta de ${label(deleting!)} excluída.`); setDeleting(null); refresh(); qc.invalidateQueries({ queryKey: ["managed-artists"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const busy = toggle.isPending || reset.isPending || remove.isPending;

  const all = accounts.data ?? [];
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((a) => (kind === "all" || a.kind === kind) && (!q || [a.name, a.username, a.email].some((v) => v?.toLowerCase().includes(q))));
  }, [all, kind, query]);
  const count = (k: AccountKind) => all.filter((a) => a.kind === k).length;

  if (me.data && !isMaster) return <EmptyState title="Área do Administrador Master">Só o Administrador Master vê os usuários.</EmptyState>;

  return (
    <div>
      <PageHeader
        title="Usuários"
        description={accounts.data ? `${all.length} conta${all.length === 1 ? "" : "s"}: ${count("producer")} produtor${count("producer") === 1 ? "" : "es"}, ${count("point")} Augustus` : <span className="inline-block h-[1lh] w-48 animate-pulse rounded bg-line align-middle" aria-hidden />}
        actions={<Button onClick={() => setCreating(true)}><Plus /> Novo usuário</Button>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Buscar usuário</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome, usuário ou e-mail" className={`${field} pl-9`} />
        </label>
        <label>
          <span className="sr-only">Tipo de conta</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className={`${field} w-auto`}>
            <option value="all">Todos os tipos</option>
            <option value="master">Master</option>
            <option value="producer">Produtor</option>
            <option value="point">Augustus</option>
          </select>
        </label>
      </div>

      {accounts.isLoading || !me.data ? (
        <ul className="panel divide-y divide-line" aria-busy aria-label="Carregando usuários">
          {[0, 1, 2].map((i) => <li key={i} className="flex items-center gap-4 px-5 py-4"><span className="h-10 w-10 animate-pulse rounded-full bg-line" /><span className="grid flex-1 gap-2"><span className="h-4 w-40 animate-pulse rounded bg-line" /><span className="h-3 w-56 animate-pulse rounded bg-line/70" /></span></li>)}
        </ul>
      ) : accounts.isError ? (
        <EmptyState title="Não foi possível carregar os usuários" actions={<Button variant="outline" onClick={() => accounts.refetch()}>Tentar novamente</Button>}>Verifique a conexão e tente de novo.</EmptyState>
      ) : list.length === 0 ? (
        all.length <= 1
          ? <EmptyState title="Só você por aqui" actions={<Button onClick={() => setCreating(true)}><Plus /> Novo usuário</Button>}>Crie contas de Produtor para cuidar dos shows dos artistas, ou de Augustus para só acompanhar.</EmptyState>
          : <EmptyState title="Nenhum usuário encontrado" actions={<Button variant="outline" onClick={() => { setQuery(""); setKind("all"); }}>Limpar filtros</Button>}>Tente outro nome ou tipo de conta.</EmptyState>
      ) : (
        <ul className="panel divide-y divide-line">
          {list.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-medium text-white ${KIND_BG[a.kind]}`} aria-hidden>{label(a).charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{label(a)}{a.isSelf && <span className="text-ink-soft"> (você)</span>}</span>
                  {!a.active ? <span className="pi-status pi-status--cancelled">Bloqueado</span> : a.provisional ? <span className="pi-status pi-status--draft">Senha provisória</span> : null}
                  {resumo2fa.data && <span className={`pi-status ${cadastrados.includes(a.id) ? "pi-status--published" : "pi-status--draft"}`}>{cadastrados.includes(a.id) ? "Duas etapas" : "Sem duas etapas"}</span>}
                </div>
                <div className="truncate text-sm text-ink-soft">{[a.username && `@${a.username}`, a.email].filter(Boolean).join(" · ")}</div>
                <div className="text-sm text-ink-soft">
                  {KIND_LABEL[a.kind]}{a.kind === "producer" && ` · ${a.artists} artista${a.artists === 1 ? "" : "s"}`} · Último acesso: {when(a.lastSignInAt)}
                </div>
              </div>
              {!a.isSelf && cadastrados.includes(a.id) && (
                <IconButton label={`Zerar duas etapas de ${label(a)}`} disabled={zerar.isPending} onClick={() => { if (confirm(`Zerar as duas etapas de ${label(a)}? Use quando a pessoa perdeu o celular e os códigos de reserva. Ela sai de todos os aparelhos e cadastra o celular de novo no próximo login.`)) zerar.mutate(a); }}><ShieldX className="h-[18px] w-[18px]" /></IconButton>
              )}
              {!a.isSelf && a.kind !== "master" && (
                <span className="flex shrink-0 gap-1">
                  <IconButton label={`Redefinir senha de ${label(a)}`} disabled={busy} onClick={() => { setResetting(a); setZapReset(a.whatsapp ? maskPhone(a.whatsapp) : ""); }}><KeyRound className="h-[18px] w-[18px]" /></IconButton>
                  <IconButton label={a.active ? `Bloquear ${label(a)}` : `Liberar ${label(a)}`} disabled={busy} onClick={() => toggle.mutate({ id: a.id, active: !a.active })}>{a.active ? <ShieldOff className="h-[18px] w-[18px]" /> : <ShieldCheck className="h-[18px] w-[18px]" />}</IconButton>
                  <IconButton label={`Excluir ${label(a)}`} disabled={busy} onClick={() => setDeleting(a)} className="hover:text-pink-ink"><Trash2 className="h-[18px] w-[18px]" /></IconButton>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <NewUserDrawer open={creating} onOpenChange={setCreating} onCreated={(r) => { setResultado(r); refresh(); }} />
      <ResultadoDialog resultado={resultado} onClose={() => setResultado(null)} />

      <Dialog.Root open={!!resetting} onOpenChange={(o) => { if (!o && !reset.isPending) setResetting(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0c0d12]/50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-line bg-sheet p-6">
            <Dialog.Title className="section-title">Redefinir a senha de {resetting && label(resetting)}?</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-ink-soft">A senha atual deixa de valer em todos os aparelhos. Com WhatsApp, a pessoa recebe um código e cria a senha nova. Sem WhatsApp, você vê uma senha provisória de 6 números, que vale 48 horas.</Dialog.Description>
            <form className="mt-4 grid gap-4" onSubmit={(e) => { e.preventDefault(); reset.mutate(); }}>
              <label className="grid gap-2 text-sm font-medium">WhatsApp (opcional)<input className={field} inputMode="tel" autoComplete="off" placeholder="(00)00000-0000" value={zapReset} onChange={(e) => setZapReset(maskPhone(e.target.value))} /></label>
              <div className="flex justify-end gap-2"><Dialog.Close asChild><Button type="button" variant="outline" disabled={reset.isPending}>Cancelar</Button></Dialog.Close><Button type="submit" disabled={reset.isPending}>{reset.isPending ? "Salvando…" : "Redefinir senha"}</Button></div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={!!deleting} onOpenChange={(o) => { if (!o && !remove.isPending) setDeleting(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0c0d12]/50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-line bg-sheet p-6">
            <Dialog.Title className="section-title">Excluir a conta de {deleting && label(deleting)}?</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-ink-soft">
              A pessoa perde o acesso na hora.{" "}
              {deleting?.kind === "producer" && deleting.artists > 0 ? `${deleting.artists} artista${deleting.artists === 1 ? " fica" : "s ficam"} sem produtor e continua${deleting.artists === 1 ? "" : "m"} com você. ` : ""}
              Não dá para desfazer. Para só impedir o acesso, use Bloquear.
            </Dialog.Description>
            <div className="mt-5 flex justify-end gap-2">
              <Dialog.Close asChild><Button variant="outline" autoFocus disabled={remove.isPending}>Cancelar</Button></Dialog.Close>
              <Button variant="destructive" disabled={remove.isPending} onClick={() => deleting && remove.mutate(deleting.id)}>{remove.isPending ? "Excluindo…" : "Excluir conta"}</Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

type Resultado = { nome: string; usuario?: string; codigo_enviado?: true; senha_provisoria?: string; falha_whatsapp?: string };

/** Mostra uma vez a senha provisória (sem WhatsApp ou se o envio falhou) ou avisa que o código foi pelo WhatsApp. */
function ResultadoDialog({ resultado, onClose }: { resultado: Resultado | null; onClose: () => void }) {
  const r = resultado;
  return (
    <Dialog.Root open={!!r} onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0c0d12]/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[20px_4px_20px_20px] border border-line bg-sheet p-6">
          {r?.codigo_enviado ? <>
            <Dialog.Title className="section-title flex items-center gap-2"><MessageCircle className="h-5 w-5 text-teal-ink" /> Código enviado pelo WhatsApp</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-ink-soft">{r.nome} recebeu um código de 6 números. Na tela de entrar, é só tocar em "Esqueci a senha"{r.usuario ? ` com o usuário ${r.usuario}` : ""} e digitar o código. Ele vale 10 minutos.</Dialog.Description>
          </> : r ? <>
            <Dialog.Title className="section-title">Senha provisória de {r.nome}</Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-ink-soft">
              {r.falha_whatsapp ? `O código não saiu pelo WhatsApp porque ${r.falha_whatsapp}. ` : ""}Passe esta senha para a pessoa{r.usuario ? ` (usuário ${r.usuario})` : ""}. Ela aparece só agora, vale 48 horas e é trocada no primeiro acesso.
            </Dialog.Description>
            <p className="tabular mt-4 rounded-[12px_3px_12px_12px] bg-paper py-3 text-center font-poster text-[32px] font-bold tracking-[.2em]">{r.senha_provisoria}</p>
            <Button type="button" variant="outline" className="mt-3 w-full" onClick={() => navigator.clipboard?.writeText(r.senha_provisoria ?? "").then(() => toast.success("Senha copiada."))}><Copy /> Copiar a senha</Button>
          </> : null}
          <div className="mt-5 flex justify-end"><Dialog.Close asChild><Button>Pronto</Button></Dialog.Close></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const emptyForm = { name: "", username: "", email: "", whatsapp: "", kind: "producer" as "producer" | "point" };

function NewUserDrawer({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (o: boolean) => void; onCreated: (r: Resultado) => void }) {
  const createFn = useServerFn(createAdminAccount);
  const [form, setForm] = useState(emptyForm);
  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const create = useMutation({
    mutationFn: () => createFn({ data: form }),
    onSuccess: (r) => {
      onCreated({ nome: form.name, usuario: form.username, ...r });
      setForm(emptyForm); onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message.startsWith("[") ? "Confira os campos e tente de novo." : e.message),
  });

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!create.isPending) onOpenChange(o); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0c0d12]/40" />
        <Dialog.Content className="drawer-in fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-sheet">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <Dialog.Title className="section-title">Novo usuário</Dialog.Title>
            <Dialog.Close asChild><IconButton label="Fechar"><X className="h-5 w-5" /></IconButton></Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Crie uma conta de Administrador Produtor ou Augustus.</Dialog.Description>
          <form className="grid flex-1 content-start gap-4 overflow-y-auto px-5 py-5" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
            <label className="grid gap-2 text-sm font-medium">Tipo de conta
              <select className={field} value={form.kind} onChange={set("kind")}>
                <option value="producer">Administrador Produtor: shows e galeria dos artistas ligados a ele</option>
                <option value="point">Administrador Augustus: só acompanha, sem editar</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium">Nome<input className={field} required minLength={2} value={form.name} onChange={set("name")} autoComplete="off" /></label>
            <label className="grid gap-2 text-sm font-medium">Usuário
              <input className={field} required minLength={3} maxLength={30} pattern="[a-z0-9][a-z0-9._\-]{1,28}[a-z0-9]" value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase().replace(/\s+/g, "") }))}
                placeholder="dudaproducao" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" />
              <span className="text-xs font-normal text-ink-soft">É o que a pessoa digita para entrar. Letras minúsculas, números, ponto, hífen ou sublinhado.</span>
            </label>
            <label className="grid gap-2 text-sm font-medium">E-mail (opcional)<input className={field} type="email" value={form.email} onChange={set("email")} placeholder="nome@exemplo.com" autoComplete="off" /></label>
            <label className="grid gap-2 text-sm font-medium">WhatsApp (opcional)
              <input className={field} inputMode="tel" value={form.whatsapp} onChange={(e) => setForm((f) => ({ ...f, whatsapp: maskPhone(e.target.value) }))} placeholder="(00)00000-0000" autoComplete="off" />
              <span className="text-xs font-normal text-ink-soft">Com WhatsApp, a pessoa recebe um código e cria a própria senha. Sem WhatsApp, você vê uma senha provisória de 6 números para passar a ela.</span>
            </label>
            <Button type="submit" size="lg" disabled={create.isPending} className="mt-2">{create.isPending ? "Criando…" : "Criar usuário"}</Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
