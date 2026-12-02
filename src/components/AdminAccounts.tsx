import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UserPlus, ShieldOff, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listAdminAccounts, inviteAdminAccount, setAdminAccountActive, deleteAdminAccount, type AccountKind } from "@/lib/adminAccounts.functions";

const KIND_LABEL: Record<AccountKind, string> = { producer: "Administrador Produtor", point: "Administrador Point", admin: "Administrador (antigo)" };

export function AdminAccounts() {
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState<"producer" | "point">("producer");
  const [deleting, setDeleting] = useState<{ id: string; email: string; kind: AccountKind } | null>(null);
  const qc = useQueryClient();
  const listFn = useServerFn(listAdminAccounts);
  const inviteFn = useServerFn(inviteAdminAccount);
  const activeFn = useServerFn(setAdminAccountActive);
  const deleteFn = useServerFn(deleteAdminAccount);
  const accounts = useQuery({ queryKey: ["admin-accounts"], queryFn: () => listFn() });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-accounts"] }); qc.invalidateQueries({ queryKey: ["admin-stats"] }); };
  const invite = useMutation({ mutationFn: () => inviteFn({ data: { email, kind } }), onSuccess: () => { toast.success(`Convite enviado para ${email}.`); setEmail(""); refresh(); }, onError: (e: Error) => toast.error(e.message) });
  const toggle = useMutation({ mutationFn: (item: { id: string; active: boolean }) => activeFn({ data: item }), onSuccess: () => { toast.success("Acesso atualizado."); refresh(); }, onError: (e: Error) => toast.error(e.message) });
  const remove = useMutation({ mutationFn: (id: string) => deleteFn({ data: { id } }), onSuccess: () => { toast.success("Conta excluída."); setDeleting(null); refresh(); qc.invalidateQueries({ queryKey: ["managed-artists"] }); }, onError: (e: Error) => toast.error(e.message) });

  return <section className="panel grid gap-5 p-5">
    <div><h2 className="font-medium">Administradores</h2><p className="text-sm text-ink-soft"><b className="font-medium text-ink">Produtor</b> cuida dos shows e da galeria dos artistas que você ligar a ele. <b className="font-medium text-ink">Point</b> só acompanha: vê todos os artistas e agendas, sem editar. Só o Administrador Master vê esta seção.</p></div>
    <form className="flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); invite.mutate(); }}>
      <label className="min-w-48 flex-1 text-sm font-medium" htmlFor="admin-email">E-mail
        <Input id="admin-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nome@exemplo.com" className="mt-1" />
      </label>
      <label className="text-sm font-medium" htmlFor="admin-kind">Tipo de conta
        <select id="admin-kind" value={kind} onChange={(event) => setKind(event.target.value as "producer" | "point")} className="mt-1 block h-9 rounded-md border border-line bg-sheet px-3 text-sm">
          <option value="producer">Administrador Produtor</option>
          <option value="point">Administrador Point</option>
        </select>
      </label>
      <Button type="submit" disabled={invite.isPending} className="self-end"><UserPlus /> {invite.isPending ? "Enviando…" : "Enviar convite"}</Button>
    </form>
    {accounts.isLoading && <p className="text-sm text-ink-soft">Carregando contas…</p>}
    {accounts.isError && <p role="alert" className="text-sm text-pink-ink">Não foi possível carregar os administradores. Tente novamente.</p>}
    {accounts.data?.length === 0 && <p className="text-sm text-ink-soft">Nenhuma conta de Produtor ou Point ainda.</p>}
    <ul className="divide-y divide-line">
      {accounts.data?.map((account) => <li key={account.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="min-w-0"><div className="break-all font-medium">{account.email}</div><div className="text-sm text-ink-soft">{KIND_LABEL[account.kind]}</div><span className={`pi-status ${account.active ? "pi-status--published" : "pi-status--cancelled"}`}>{account.active ? "Ativo" : "Bloqueado"}</span></div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={toggle.isPending || remove.isPending} onClick={() => toggle.mutate({ id: account.id, active: !account.active })}>{account.active ? <ShieldOff /> : <ShieldCheck />}{account.active ? "Bloquear" : "Ativar"}</Button>
          <Button size="sm" variant="outline" disabled={toggle.isPending || remove.isPending} onClick={() => setDeleting({ id: account.id, email: account.email, kind: account.kind })} aria-label={`Excluir ${account.email}`}><Trash2 /> Excluir conta</Button>
        </div>
      </li>)}
    </ul>
    {deleting && <div role="dialog" aria-modal="true" aria-labelledby="delete-admin-title" className="fixed inset-0 z-50 flex items-center justify-center bg-[#110a22]/50 p-4" onKeyDown={(e) => { if (e.key === "Escape") setDeleting(null); }}>
      <div className="w-full max-w-md rounded-[10px] border border-line bg-sheet p-6">
        <h3 id="delete-admin-title" className="section-title">Excluir a conta {deleting.email}?</h3>
        <p className="mt-2 text-sm text-ink-soft">A conta {deleting.email} será excluída. {deleting.kind === "point" ? "Ela perde o acesso à agenda." : "Os artistas ligados a ela ficam sem produtor e continuam com o Master."} Não dá para desfazer.</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="outline" autoFocus disabled={remove.isPending} onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate(deleting.id)}>{remove.isPending ? "Excluindo…" : "Excluir conta"}</Button></div>
      </div>
    </div>}
  </section>;
}