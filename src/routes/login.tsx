import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { AugLogo, EfcsysSignature, LogoMark, ThemeToggle } from "@/components/brand";
import { fita } from "@/lib/fita";
import { GOOGLE_ENABLED } from "@/lib/features";
import { supabase } from "@/integrations/supabase/client";
import { LOGIN_DOMAIN, loginEmail } from "@/lib/login";
import { entrarComEmailContato } from "@/lib/loginContato.functions";
import { duasEtapas, guardarEtapa, recuperarSenha, type Etapa } from "@/integrations/supabase/client";
import { CodigoOtp, type EstadoOtp } from "@/components/CodigoOtp";
import { CadastroAutenticador, CampoCodigo, PassoCodigo } from "@/components/DuasEtapas";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [
      { title: "Entrar — Artistas da Augustus Produções" },
      {
        name: "description",
        content:
          "Acesse sua conta administrativa na plataforma Artistas da Augustus Produções para gerenciar artistas e agendas.",
      },
      { property: "og:title", content: "Entrar — Artistas da Augustus Produções" },
      { property: "og:description", content: "Acesse sua conta administrativa na plataforma Artistas da Augustus Produções." },
      { property: "og:url", content: "https://agenda.efcsys.com/login" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://agenda.efcsys.com/login" }],
  }),
});

function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ login: "", password: "" });
  const [etapa, setEtapa] = useState<Etapa | null>(null); // duas etapas: falta o código ou cadastrar o celular
  const [modo, setModo] = useState<"entrar" | "pedir" | "codigo" | "autenticador">("entrar"); // esqueci a senha: escolher o caminho e digitar o código
  const card = useRef<HTMLElement>(null);
  // troca dentro do cartão com a fita (a mesma transição do login, em tamanho de cartão)
  const trocar = (m: typeof modo) => (card.current ? fita(() => setModo(m), card.current) : setModo(m));

  // If already signed in, jump to dashboard. Se a página recarregou no meio das duas etapas, continua de onde parou.
  useEffect(() => {
    window.__augSplashFim?.(true); // a abertura animada é só do painel
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
      else duasEtapas.aberta().then(setEtapa).catch(() => undefined);
    });
  }, [navigate]);

  // a fita cobre a tela, o painel carrega por baixo e ela recua já no painel
  const abrirPainel = async () => { duasEtapas.avisarEntrada(); await fita(() => navigate({ to: "/dashboard", replace: true })); };

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const email = loginEmail(form.login);
      const tentativa = await supabase.auth.signInWithPassword({ email, password: form.password });
      let { error } = tentativa;
      let proxima: Etapa | undefined = "etapa" in tentativa ? tentativa.etapa : undefined;
      // Contas criadas pelo Master entram pelo usuário; o e-mail digitado pode ser o de contato.
      if (error && /invalid login credentials/i.test(error.message) && email.includes("@") && !email.endsWith(`@${LOGIN_DOMAIN}`)) {
        const r = await entrarComEmailContato({ data: { email, password: form.password } });
        if (r.ok && "etapa" in r) { guardarEtapa(r.etapa_token ?? null); proxima = r.etapa as Etapa; error = null; }
        else if (r.ok) {
          const set = await supabase.auth.setSession({ access_token: r.access_token, refresh_token: r.refresh_token });
          error = set.error;
        }
      }
      if (error) throw new Error(/invalid login credentials/i.test(error.message) ? "Usuário ou senha incorretos. Confira e tente de novo." : error.message);
      if (proxima) { setForm((f) => ({ ...f, password: "" })); setEtapa(proxima); return; } // administrador: falta a segunda etapa
      await abrirPainel();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao autenticar");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/login` },
      });
      if (error) throw error;
      return; // redireciona para o Google
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro no login com Google");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-dvh bg-paper lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="pi-stage relative hidden flex-col overflow-hidden p-10 text-white lg:flex">
        <AugLogo draw className="pointer-events-none absolute -right-[14%] -bottom-[16%] w-[92%] text-white opacity-[0.18]" />
        <span className="relative flex items-center gap-2.5">
          <LogoMark inverse />
          <span className="leading-tight"><span className="block font-poster text-[15px] font-semibold">Artistas</span><span className="block text-xs text-white/80">Augustus Produções</span></span>
        </span>
        <h1 className="poster-title relative mt-auto text-[84px]"><span className="aug-mask"><span>Artistas</span></span></h1>
        <p className="relative mt-3 max-w-[30ch] text-lg text-white/90">A agenda de shows dos artistas da Augustus Produções, num lugar só.</p>
        <div className="relative mt-7 [&_.tabular]:text-white/70"><EfcsysSignature version className="text-white/80 hover:text-white" /></div>
      </aside>

      <main className="pt-safe flex flex-col px-5 py-4 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" /> Início</Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto grid w-full max-w-[400px] flex-1 content-center gap-4 py-8">
          <div className="mb-2 lg:hidden">
            <LogoMark size={84} draw />
            <h1 className="poster-title mt-4 text-[38px]"><span className="aug-mask"><span>Artistas</span></span></h1>
            <p className="text-ink-soft">Augustus Produções</p>
          </div>
          <section ref={card} className="panel relative grid gap-4 overflow-hidden p-6 sm:p-7">
            {modo !== "entrar" && !etapa ? <EsqueciSenha modo={modo} loginInicial={form.login} trocar={trocar}
              aoEntrar={(proxima) => { if (proxima) { setModo("entrar"); setEtapa(proxima); } else void abrirPainel(); }} />
            : etapa === "codigo" ? <PassoCodigo aoEntrar={abrirPainel} aoVoltar={() => { guardarEtapa(null); setEtapa(null); }} />
            : etapa === "cadastrar" ? <>
              <h2 className="font-poster text-[22px] font-semibold">Proteja sua conta</h2>
              <p className="text-sm text-ink-soft">As contas de administrador entram com a senha e com o código do Google Authenticator. Cadastre o seu celular agora: leva um minuto.</p>
              <CadastroAutenticador aoFim={abrirPainel} />
              <button type="button" className="min-h-11 text-sm font-medium text-violet underline-offset-4 hover:underline" onClick={() => { guardarEtapa(null); setEtapa(null); }}>Voltar para entrar</button>
            </> : <>
            <h2 className="font-poster text-[22px] font-semibold">Entrar</h2>
            {GOOGLE_ENABLED && <>
              <button type="button" onClick={handleGoogle} disabled={loading} className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet text-sm font-medium hover:border-ink-soft disabled:opacity-60">
                <GoogleIcon /> Entrar com Google
              </button>
              <p className="text-center text-xs text-ink-soft">ou com e-mail</p>
            </>}
            <form className="grid gap-4" onSubmit={handleEmailSubmit}>
              <Field label="Usuário ou e-mail">
                <input type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" required value={form.login} onChange={(e) => setForm((f) => ({ ...f, login: e.target.value }))} className={inputCls} />
              </Field>
              <Field label="Senha" extra={<button type="button" onClick={() => trocar("pedir")} className="text-sm font-medium text-violet underline-offset-4 hover:underline">Esqueci a senha</button>}>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} autoComplete="current-password" required minLength={6} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className={`${inputCls} pr-12`} />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute top-1/2 right-1 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-md text-ink-soft hover:bg-paper hover:text-ink" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>
              <button type="submit" disabled={loading} className="inline-flex h-12 w-full items-center justify-center rounded-[12px_3px_12px_12px] bg-primary text-[15px] font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[.98] disabled:opacity-60">
                {loading ? "Entrando…" : "Entrar"}
              </button>
            </form>
            <p className="text-center text-xs leading-relaxed text-ink-soft">
              Ao entrar você concorda com os <Link to="/termos" className="font-medium text-violet underline-offset-4 hover:underline">Termos</Link> e a <Link to="/privacidade" className="font-medium text-violet underline-offset-4 hover:underline">Política de Privacidade</Link>.
            </p>
            </>}
          </section>
        </div>
        <div className="mx-auto pb-2 lg:hidden"><EfcsysSignature version /></div>
      </main>
    </div>
  );
}

const inputCls = "h-12 w-full rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet px-3.5 text-base outline-none transition focus:border-violet focus:ring-4 focus:ring-violet/15";

function Field({ label, children, extra }: { label: string; children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <div className="block">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium" aria-hidden>{label}</span>
        {extra}
      </div>
      <label className="block"><span className="sr-only">{label}</span>{children}</label>
    </div>
  );
}

const linkCls = "min-h-11 text-sm font-medium text-violet underline-offset-4 hover:underline disabled:opacity-60";
const btnCls = "inline-flex h-12 w-full items-center justify-center rounded-[12px_3px_12px_12px] bg-primary text-[15px] font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[.98] disabled:opacity-60";
const outlineCls = "inline-flex h-12 w-full items-center justify-center rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet text-[15px] font-semibold transition hover:border-ink-soft active:scale-[.98] disabled:opacity-60";

type ModoSenha = "pedir" | "codigo" | "autenticador";
/**
 * Esqueci a senha (padrão EFCsys), dois caminhos: com as duas etapas, o código do Google Authenticator (ou de reserva)
 * e a senha nova; sem elas, o código de 6 números pelo WhatsApp da conta, conferido com a animação das caixas.
 */
function EsqueciSenha({ modo, loginInicial, trocar, aoEntrar }: { modo: ModoSenha; loginInicial: string; trocar: (m: "entrar" | ModoSenha) => unknown; aoEntrar: (etapa: Etapa | null) => void }) {
  const [login, setLogin] = useState(loginInicial);
  const [aviso, setAviso] = useState("");
  const [codigo, setCodigo] = useState("");
  const [estado, setEstado] = useState<EstadoOtp>("digitando");
  const [liberado, setLiberado] = useState(false);
  const [senha, setSenha] = useState({ nova: "", repetir: "" });
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [reserva, setReserva] = useState(false);

  async function salvarAutenticador(e: React.FormEvent) {
    e.preventDefault();
    if (!reserva && codigo.length !== 6) return setErro("Digite os 6 números do Google Authenticator.");
    if (reserva && codigo.replace(/[^A-Z0-9]/gi, "").length !== 10) return setErro("O código de reserva tem 10 letras e números.");
    if (senha.nova.length < 8) return setErro("A senha precisa de pelo menos 8 caracteres.");
    if (senha.nova !== senha.repetir) return setErro("As duas senhas não são iguais. Digite de novo.");
    setOcupado(true); setErro("");
    try { await recuperarSenha.autenticador(login, codigo, senha.nova); aoEntrar(null); }
    catch (e2) { setErro(e2 instanceof Error ? e2.message : "Não foi possível salvar."); setCodigo(""); setOcupado(false); }
  }

  function irAutenticador() {
    if (!login.trim()) return setErro("Digite o seu usuário ou e-mail.");
    setErro(""); setCodigo(""); void trocar("autenticador");
  }

  async function pedir(e?: React.FormEvent) {
    e?.preventDefault();
    if (!login.trim()) return setErro("Digite o seu usuário ou e-mail.");
    setOcupado(true); setErro("");
    try {
      setAviso(await recuperarSenha.pedir(login));
      setCodigo(""); setEstado("digitando"); setLiberado(false);
      if (modo === "pedir") await trocar("codigo");
      else toast.success("Pedimos um código novo.");
    } catch (e2) { setErro(e2 instanceof Error ? e2.message : "Não foi possível pedir o código."); }
    finally { setOcupado(false); }
  }

  async function digitar(v: string) {
    setCodigo(v); setErro("");
    if (estado === "erro") setEstado("digitando");
    if (v.length !== 6) return;
    setEstado("conferindo");
    try { await recuperarSenha.verificar(login, v); setEstado("ok"); }
    catch (e2) { setEstado("erro"); setErro(e2 instanceof Error ? e2.message : "Código errado."); setTimeout(() => setCodigo(""), 380); }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (senha.nova.length < 8) return setErro("A senha precisa de pelo menos 8 caracteres.");
    if (senha.nova !== senha.repetir) return setErro("As duas senhas não são iguais. Digite de novo.");
    setOcupado(true); setErro("");
    try { aoEntrar(await recuperarSenha.confirmar(login, codigo, senha.nova)); }
    catch (e2) { setErro(e2 instanceof Error ? e2.message : "Não foi possível salvar."); setOcupado(false); }
  }

  if (modo === "pedir") return (
    <form className="grid gap-4" onSubmit={pedir}>
      <h2 className="font-poster text-[22px] font-semibold">Criar ou recuperar a senha</h2>
      <p className="text-sm text-ink-soft">Com as duas etapas ativas, use o código do Google Authenticator. Sem elas, mandamos um código de 6 números para o WhatsApp da conta.</p>
      <label className="grid gap-1.5 text-sm font-medium">Usuário ou e-mail
        <input type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" required value={login} onChange={(e) => setLogin(e.target.value)} className={inputCls} autoFocus />
      </label>
      {erro && <p role="alert" className="text-sm font-medium text-pink-ink">{erro}</p>}
      <button type="button" disabled={ocupado} className={btnCls} onClick={irAutenticador}>Usar o Google Authenticator</button>
      <button type="submit" disabled={ocupado} className={outlineCls}>{ocupado ? "Enviando…" : "Receber código pelo WhatsApp"}</button>
      <p className="text-center text-xs leading-relaxed text-ink-soft">Sem duas etapas e sem WhatsApp na conta? Peça ao Administrador Master para redefinir a senha.</p>
      <button type="button" className={linkCls} onClick={() => trocar("entrar")}>Voltar para entrar</button>
    </form>
  );

  if (modo === "autenticador") return (
    <form className="grid gap-4" onSubmit={salvarAutenticador} noValidate>
      <h2 className="font-poster text-[22px] font-semibold">Recuperar com o Authenticator</h2>
      <p className="text-sm text-ink-soft">{reserva ? "Digite um dos códigos de reserva que você guardou. Cada um vale uma vez." : "Abra o Google Authenticator, digite o código da Artistas Augustus e crie a senha nova."}</p>
      <label className="grid gap-1.5"><span className="text-sm font-medium">{reserva ? "Código de reserva" : "Código do autenticador"}</span>
        <CampoCodigo id="codigo-recuperar" reserva={reserva} valor={codigo} setValor={(v) => { setCodigo(v); setErro(""); }} /></label>
      <label className="grid gap-1.5 text-sm font-medium">Senha nova
        <input type="password" autoComplete="new-password" required minLength={8} value={senha.nova} onChange={(e) => setSenha((s) => ({ ...s, nova: e.target.value }))} className={inputCls} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Repita a senha nova
        <input type="password" autoComplete="new-password" required minLength={8} value={senha.repetir} onChange={(e) => setSenha((s) => ({ ...s, repetir: e.target.value }))} className={inputCls} />
      </label>
      {erro && <p role="alert" className="text-sm font-medium text-pink-ink">{erro}</p>}
      <button type="submit" disabled={ocupado} className={btnCls}>{ocupado ? "Salvando…" : "Salvar e entrar"}</button>
      <div className="flex flex-wrap justify-between gap-2">
        <button type="button" className={linkCls} onClick={() => { setReserva(!reserva); setCodigo(""); setErro(""); }}>{reserva ? "Usar o código do autenticador" : "Perdeu o celular? Código de reserva"}</button>
        <button type="button" className={linkCls} onClick={() => trocar("pedir")}>Voltar</button>
      </div>
    </form>
  );

  return (
    <div className="grid gap-4">
      <h2 className="font-poster text-[22px] font-semibold">{liberado ? "Crie a senha nova" : "Digite o código"}</h2>
      {!liberado && <p className="text-sm text-ink-soft">{aviso || "Se a conta tiver WhatsApp cadastrado, o código chega em instantes."} Ele vale 10 minutos.</p>}
      {!liberado && <div className="py-2"><CodigoOtp valor={codigo} onChange={digitar} estado={estado} onFimOk={() => setLiberado(true)} /></div>}
      {liberado && (
        <form className="otp-libera grid gap-4" onSubmit={salvar}>
          <label className="grid gap-1.5 text-sm font-medium">Senha nova
            <input type="password" autoComplete="new-password" required minLength={8} value={senha.nova} onChange={(e) => setSenha((s) => ({ ...s, nova: e.target.value }))} className={inputCls} autoFocus />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">Repita a senha nova
            <input type="password" autoComplete="new-password" required minLength={8} value={senha.repetir} onChange={(e) => setSenha((s) => ({ ...s, repetir: e.target.value }))} className={inputCls} />
          </label>
          <button type="submit" disabled={ocupado} className={btnCls}>{ocupado ? "Salvando…" : "Salvar e entrar"}</button>
        </form>
      )}
      {erro && <p role="alert" className="text-center text-sm font-medium text-pink-ink">{erro}</p>}
      <div className="flex flex-wrap justify-between gap-2">
        <button type="button" className={linkCls} onClick={() => trocar("entrar")}>Voltar para entrar</button>
        {!liberado && <button type="button" className={linkCls} disabled={ocupado} onClick={() => pedir()}>Reenviar código</button>}
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.3 12 2.3 6.9 2.3 2.8 6.4 2.8 11.5S6.9 20.7 12 20.7c6.9 0 9.1-4.8 9.1-7.3 0-.5-.05-.9-.13-1.2H12z" />
    </svg>
  );
}
