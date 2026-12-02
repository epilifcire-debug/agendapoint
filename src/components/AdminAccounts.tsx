import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, EyeOff, KeyRound, ShieldCheck, ShieldOff, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createAdminAccount,
  deleteAdminAccount,
  listAdminAccounts,
  setAdminAccountActive,
  setAdminAccountPassword,
  type AccountKind,
} from "@/lib/adminAccounts.functions";
import { PROVISIONAL_PASSWORD } from "@/lib/login";

const KIND_LABEL: Record<AccountKind, string> = { producer: "Administrador Produtor", point: "Administrador Point", admin: "Administrador (antigo)" };
const emptyForm = { name: "", username: "", email: "", password: PROVISIONAL_PASSWORD, kind: "producer" as "producer" | "point" };

type Account = { id: string; email: string; username: string | null; name: string; kind: AccountKind };
const label = (a: Account) => a.name || a.username || a.email;

/** Contas de Produtor e Point: o Master cria com senha, sem convite por e-mail. */
export function AdminAccounts() {
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [deleting, setDeleting] = useState<Account | null>(null);
  const [resetting, setResetting] = useState<Account | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const qc = useQueryClient();
  const listFn = useServerFn(listAdminAccounts);
  const createFn = useServerFn(createAdminAccount);
  const activeFn = useServerFn(setAdminAccountActive);
  const passwordFn = useServerFn(setAdminAccountPassword);
  const deleteFn = useServerFn(deleteAdminAccount);
  const accounts = useQuery({ queryKey: ["admin-accounts"], queryFn: () => listFn() });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-accounts"] }); qc.invalidateQueries({ queryKey: ["admin-stats"] }); };

  const create = useMutation({
    mutationFn: () => createFn({ data: form }),
    onSuccess: () => { toast.success(`Conta criada. ${form.name} entra com o usuário ${form.username.trim().toLowerCase()} e a senha ${form.password}, e troca no primeiro acesso.`); setForm(emptyForm); setShowPassword(false); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const toggle = useMutation({ mutationFn: (item: { id: string; active: boolean }) => activeFn({ data: item }), onSuccess: () => { toast.success("Acesso atualizado."); refresh(); }, onError: (e: Error) => toast.error(e.message) });
  const changePassword = useMutation({
    mutationFn: () => passwordFn({ data: { id: resetting!.id, password: newPassword } }),
    onSuccess: () => { toast.success(`Senha redefinida para ${newPassword}. A pessoa cria uma nova ao entrar.`); setResetting(null); setNewPassword(""); },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({ mutationFn: (id: string) => deleteFn({ data: { id } }), onSuccess: () => { toast.success("Conta excluída."); setDeleting(null); refresh(); qc.invalidateQueries({ queryKey: ["managed-artists"] }); }, onError: (e: Error) => toast.error(e.message) });
  const busy = toggle.isPending || remove.isPending || changePassword.isPending;
  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return <section className="panel grid gap-5 p-5">
    <div><h2 className="font-medium">Administradores</h2><p className="text-sm text-ink-soft"><b className="font-medium text-ink">Produtor</b> cuida dos shows e da galeria dos artistas que você ligar a ele. <b className="font-medium text-ink">Point</b> só acompanha: vê todos os artistas e agendas, sem editar. Só o Administrador Master vê esta seção.</p></div>

    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); create.mutate(); }}>
      <label className="grid min-w-0 gap-1 text-sm font-medium" htmlFor="admin-name">Nome
        <Input id="admin-name" required minLength={2} value={form.name} onChange={set("name")} autoComplete="off" />
      </label>
      <label className="grid min-w-0 gap-1 text-sm font-medium" htmlFor="admin-username">Usuário
        <Input id="admin-username" required minLength={3} maxLength={30} pattern="[a-z0-9][a-z0-9._\-]{1,28}[a-z0-9]" value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase().replace(/\s+/g, "") }))} placeholder="dudaproducao" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" />
        <span className="text-xs font-normal text-ink-soft">É o que a pessoa digita para entrar. Letras minúsculas, números, ponto, hífen ou sublinhado.</span>
      </label>
      <label className="grid min-w-0 gap-1 text-sm font-medium" htmlFor="admin-email">E-mail (opcional)
        <Input id="admin-email" type="email" value={form.email} onChange={set("email")} placeholder="nome@exemplo.com" autoComplete="off" />
      </label>
      <label className="grid min-w-0 gap-1 text-sm font-medium" htmlFor="admin-password">Senha
        <span className="relative">
          <Input id="admin-password" type={showPassword ? "text" : "password"} required minLength={8} value={form.password} onChange={set("password")} autoComplete="new-password" className="pr-10" />
          <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Esconder senha" : "Mostrar senha"} className="absolute top-1/2 right-1 grid h-8 w-8 -translate-y-1/2 place-items-center rounded text-ink-soft hover:text-ink">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </span>
        <span className="text-xs font-normal text-ink-soft">Senha provisória: no primeiro acesso a pessoa cria a própria senha.</span>
      </label>
      <label className="grid min-w-0 gap-1 text-sm font-medium" htmlFor="admin-kind">Tipo de conta
        <select id="admin-kind" value={form.kind} onChange={set("kind")} className="block h-9 w-full rounded-md border border-line bg-sheet px-3 text-sm">
          <option value="producer">Administrador Produtor</option>
          <option value="point">Administrador Point</option>
        </select>
      </label>
      <div className="sm:col-span-2"><Button type="submit" disabled={create.isPending}><UserPlus /> {create.isPending ? "Criando…" : "Criar conta"}</Button></div>
    </form>

    {accounts.isLoading && <p className="text-sm text-ink-soft">Carregando contas…</p>}
    {accounts.isError && <p role="alert" className="text-sm text-pink-ink">Não foi possível carregar as contas. Tente novamente.</p>}
    {accounts.data?.length === 0 && <p className="text-sm text-ink-soft">Nenhuma conta de Produtor ou Point ainda.</p>}
    <ul className="divide-y divide-line">
      {accounts.data?.map((account) => <li key={account.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="min-w-0">
          <div className="font-medium">{label(account)}</div>
          <div className="break-all text-sm text-ink-soft">{[account.username && `Usuário: ${account.username}`, account.email].filter(Boolean).join(" · ")}</div>
          <div className="text-sm text-ink-soft">{KIND_LABEL[account.kind]}</div>
          <span className={`pi-status ${account.active ? "pi-status--published" : "pi-status--cancelled"}`}>{account.active ? "Ativo" : "Bloqueado"}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={busy} onClick={() => { setResetting(account); setNewPassword(PROVISIONAL_PASSWORD); }}><KeyRound /> Redefinir senha</Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => toggle.mutate({ id: account.id, active: !account.active })}>{account.active ? <ShieldOff /> : <ShieldCheck />}{account.active ? "Bloquear" : "Ativar"}</Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setDeleting(account)} aria-label={`Excluir ${label(account)}`}><Trash2 /> Excluir conta</Button>
        </div>
      </li>)}
    </ul>

    {resetting && <div role="dialog" aria-modal="true" aria-labelledby="reset-admin-title" className="fixed inset-0 z-50 flex items-center justify-center bg-[#110a22]/50 p-4" onKeyDown={(e) => { if (e.key === "Escape") setResetting(null); }}>
      <form className="w-full max-w-md rounded-[10px] border border-line bg-sheet p-6" onSubmit={(e) => { e.preventDefault(); changePassword.mutate(); }}>
        <h3 id="reset-admin-title" className="section-title">Nova senha para {label(resetting)}</h3>
        <label className="mt-3 grid gap-1 text-sm font-medium" htmlFor="reset-password">Senha nova
          <Input id="reset-password" type="text" required minLength={8} autoFocus value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
          <span className="text-xs font-normal text-ink-soft">Senha provisória: ao entrar, a pessoa cria uma senha nova.</span>
        </label>
        <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="outline" disabled={changePassword.isPending} onClick={() => setResetting(null)}>Cancelar</Button><Button type="submit" disabled={changePassword.isPending}>{changePassword.isPending ? "Salvando…" : "Redefinir senha"}</Button></div>
      </form>
    </div>}

    {deleting && <div role="dialog" aria-modal="true" aria-labelledby="delete-admin-title" className="fixed inset-0 z-50 flex items-center justify-center bg-[#110a22]/50 p-4" onKeyDown={(e) => { if (e.key === "Escape") setDeleting(null); }}>
      <div className="w-full max-w-md rounded-[10px] border border-line bg-sheet p-6">
        <h3 id="delete-admin-title" className="section-title">Excluir a conta de {label(deleting)}?</h3>
        <p className="mt-2 text-sm text-ink-soft">A conta de {label(deleting)} será excluída. {deleting.kind === "point" ? "Ela perde o acesso à agenda." : "Os artistas ligados a ela ficam sem produtor e continuam com o Master."} Não dá para desfazer.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="outline" autoFocus disabled={remove.isPending} onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Excluindo…" : "Excluir conta"}</Button></div>
      </div>
    </div>}
  </section>;
}
