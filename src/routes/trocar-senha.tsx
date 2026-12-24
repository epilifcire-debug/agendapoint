import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BrandMark, EfcsysSignature } from "@/components/brand";
import { changeOwnPassword } from "@/lib/adminAccounts.functions";
import { PROVISIONAL_PASSWORD, mustChangePassword } from "@/lib/login";

/** Primeiro acesso: quem entrou com a senha provisória cria a própria senha. */
export const Route = createFileRoute("/trocar-senha")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });
    if (!mustChangePassword(data.user)) throw redirect({ to: "/dashboard" });
    return { user: data.user };
  },
  component: ChangePasswordPage,
  head: () => ({ meta: [{ title: "Crie sua senha — Artistas da Augustus Produções" }] }),
});

const field = "h-11 w-full rounded-md border border-line bg-sheet px-3 pr-11 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";

function ChangePasswordPage() {
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();
  const changeFn = useServerFn(changeOwnPassword);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const name = String(user.user_metadata?.full_name ?? "").split(" ")[0];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) return setError("A senha precisa de pelo menos 8 caracteres.");
    if (password.toLowerCase() === PROVISIONAL_PASSWORD) return setError("Escolha uma senha diferente da provisória.");
    if (password !== confirm) return setError("As duas senhas não são iguais. Digite de novo.");
    setSaving(true);
    setError("");
    try {
      await changeFn({ data: { password } });
      // Atualiza a sessão para o app saber que a senha já foi trocada.
      await supabase.auth.refreshSession();
      navigate({ to: "/dashboard", replace: true });
    } catch (e) {
      setError(e instanceof Error && !e.message.startsWith("[") ? e.message : "Não foi possível salvar. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-paper px-5 py-10">
      <div className="w-full max-w-sm">
        <BrandMark />
        <h1 className="page-title mt-8">Crie sua senha</h1>
        <p className="mt-2 text-ink-soft">
          {name ? `${name}, você` : "Você"} entrou com a senha provisória. Escolha uma senha só sua para continuar.
        </p>
        <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
          <label className="grid gap-2 text-sm font-medium">
            Nova senha
            <span className="relative">
              <input type={show ? "text" : "password"} autoComplete="new-password" autoFocus value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} className={field} />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Esconder senha" : "Mostrar senha"} className="absolute top-1/2 right-1 grid h-9 w-9 -translate-y-1/2 place-items-center rounded text-ink-soft hover:text-ink">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
            <span className="text-xs font-normal text-ink-soft">Pelo menos 8 caracteres.</span>
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Confirme a nova senha
            <input type={show ? "text" : "password"} autoComplete="new-password" value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(""); }} className={field} />
          </label>
          {error && <p role="alert" className="text-sm text-pink-ink">{error}</p>}
          <Button type="submit" size="lg" disabled={saving} className="w-full">{saving ? "Salvando…" : "Salvar e entrar"}</Button>
          <button type="button" onClick={signOut} className="text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline">Sair</button>
        </form>
      </div>
      <EfcsysSignature version />
    </main>
  );
}
