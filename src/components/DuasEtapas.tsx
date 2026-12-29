// Duas etapas (Google Authenticator) das contas de administrador: passo do código no login, cadastro com QR e códigos de reserva.
import { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, ShieldCheck } from "lucide-react";
import { duasEtapas, type QrAutenticador } from "@/integrations/supabase/client";

const inputCls = "h-12 w-full rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet px-3.5 text-base outline-none transition focus:border-violet focus:ring-4 focus:ring-violet/15";
const btnPrimary = "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px_3px_12px_12px] bg-primary text-[15px] font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[.98] disabled:opacity-60";
const btnOutline = "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet text-sm font-medium hover:border-ink-soft";
const link = "min-h-11 text-sm font-medium text-violet underline-offset-4 hover:underline";
const msg = (e: unknown) => (e instanceof Error ? e.message : "Não foi possível continuar. Tente de novo.");
const so6 = (v: string) => v.replace(/\D/g, "").slice(0, 6);

export function CampoCodigo({ id, reserva, valor, setValor }: { id: string; reserva: boolean; valor: string; setValor: (v: string) => void }) {
  const cls = `${inputCls} text-center font-poster tabular-nums ${reserva ? "text-xl tracking-[.12em] uppercase" : "text-[28px] tracking-[.35em]"}`;
  return reserva
    ? <input id={id} className={cls} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={11} placeholder="XXXXX-XXXXX" value={valor} onChange={(e) => setValor(e.target.value.toUpperCase())} autoFocus />
    : <input id={id} className={cls} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} placeholder="000000" value={valor} onChange={(e) => setValor(so6(e.target.value))} autoFocus />;
}
function Erro({ texto }: { texto: string }) {
  return texto ? <p role="alert" className="rounded-[12px_3px_12px_12px] bg-pink/10 px-3 py-2.5 text-sm text-pink-ink">{texto}</p> : null;
}

/** Depois da senha certa: código do Google Authenticator (ou de reserva). */
export function PassoCodigo({ aoEntrar, aoVoltar }: { aoEntrar: () => void; aoVoltar: () => void }) {
  const [reserva, setReserva] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  async function confirmar(e?: React.FormEvent) {
    e?.preventDefault();
    if (!reserva && codigo.length !== 6) return setErro("Digite os 6 números do Google Authenticator.");
    if (reserva && codigo.replace(/[^A-Z0-9]/gi, "").length !== 10) return setErro("O código de reserva tem 10 letras e números.");
    setLoading(true); setErro("");
    try { await duasEtapas.confirmar(codigo); aoEntrar(); }
    catch (e2) { setErro(msg(e2)); setCodigo(""); setLoading(false); }
  }
  // 6º número digitado: confere sozinho
  useEffect(() => { if (!reserva && codigo.length === 6 && !loading) void confirmar(); }, [codigo]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-4">
      <h2 className="font-poster text-[22px] font-semibold">Duas etapas</h2>
      <p className="text-sm text-ink-soft">{reserva ? "Digite um dos códigos de reserva que você guardou. Cada um vale uma vez." : "Abra o Google Authenticator e digite o código de 6 números da Artistas Augustus."}</p>
      <form className="grid gap-4" onSubmit={confirmar} noValidate>
        <Erro texto={erro} />
        <label className="grid gap-1.5"><span className="text-sm font-medium">{reserva ? "Código de reserva" : "Código do autenticador"}</span>
          <CampoCodigo id="codigo2fa" reserva={reserva} valor={codigo} setValor={(v) => { setCodigo(v); setErro(""); }} /></label>
        <button type="submit" disabled={loading} className={btnPrimary}>{loading ? "Conferindo…" : "Entrar"}</button>
      </form>
      <div className="flex flex-wrap justify-center gap-x-5">
        <button type="button" className={link} onClick={() => { setReserva(!reserva); setCodigo(""); setErro(""); }}>{reserva ? "Usar o código do autenticador" : "Perdeu o celular? Usar código de reserva"}</button>
        <button type="button" className={link} onClick={aoVoltar}>Voltar para entrar</button>
      </div>
    </div>
  );
}

export function CodigosReserva({ codigos, aoFim }: { codigos: string[]; aoFim: () => void }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="grid gap-3">
      <p className="text-sm text-ink-soft">Guarde estes códigos de reserva fora do celular (no papel ou num gerenciador de senhas). Cada um entra uma vez, se você perder o celular. <b className="text-ink">Eles não aparecem de novo.</b></p>
      <ol className="grid list-decimal grid-cols-2 gap-x-5 gap-y-1 rounded-[12px_3px_12px_12px] bg-paper py-3 pr-3 pl-8 font-mono text-[15px] font-semibold">{codigos.map((c) => <li key={c}>{c}</li>)}</ol>
      <button type="button" className={btnOutline} onClick={() => navigator.clipboard?.writeText(codigos.join("\n")).then(() => setCopiado(true))}>{copiado ? <><Check className="h-4 w-4" /> Copiados</> : <><Copy className="h-4 w-4" /> Copiar os códigos</>}</button>
      <button type="button" className={btnPrimary} onClick={aoFim}>Já guardei, continuar</button>
    </div>
  );
}

/** Cadastro do celular. Logo depois da senha não precisa de nada; pelo Perfil, `credenciais` traz a senha (e o código atual, se já tinha). */
export function CadastroAutenticador({ credenciais, aoFim, aoVoltar }: { credenciais?: { senha: string; codigo?: string }; aoFim: () => void; aoVoltar?: () => void }) {
  const [qr, setQr] = useState<QrAutenticador | null>(null);
  const [erro, setErro] = useState("");
  const [codigo, setCodigo] = useState("");
  const [loading, setLoading] = useState(false);
  const [reserva, setReserva] = useState<string[] | null>(null);
  const [copiado, setCopiado] = useState(false);
  const pediu = useRef(false);
  useEffect(() => {
    if (pediu.current) return;
    pediu.current = true;
    duasEtapas.iniciar(credenciais).then(setQr).catch((e) => setErro(msg(e)));
  }, [credenciais]);
  async function ativar(e: React.FormEvent) {
    e.preventDefault();
    if (codigo.length !== 6) return setErro("Digite os 6 números que aparecem no Google Authenticator.");
    setLoading(true); setErro("");
    try { setReserva(await duasEtapas.ativar(codigo)); }
    catch (e2) { setErro(msg(e2)); setCodigo(""); } finally { setLoading(false); }
  }
  if (reserva) return <CodigosReserva codigos={reserva} aoFim={aoFim} />;
  if (!qr) return erro
    ? <div className="grid gap-3"><Erro texto={erro} />{aoVoltar && <button type="button" className={btnOutline} onClick={aoVoltar}>Voltar e tentar de novo</button>}</div>
    : <p className="text-sm text-ink-soft">Preparando o QR…</p>;
  return (
    <form className="grid gap-3" onSubmit={ativar} noValidate>
      <ol className="grid list-decimal gap-1 pl-5 text-sm text-ink-soft">
        <li>Instale o <b className="text-ink">Google Authenticator</b> no celular.</li>
        <li>Toque em <b className="text-ink">+</b> e leia o QR. No próprio celular, use “Abrir no autenticador”.</li>
        <li>Digite o código de 6 números que aparecer.</li>
      </ol>
      <div className="mx-auto my-1 aspect-square w-48 rounded-[16px_4px_16px_16px] bg-white p-2 ring-2 ring-violet [&_svg]:block [&_svg]:h-full [&_svg]:w-full" role="img" aria-label="QR para o Google Authenticator" dangerouslySetInnerHTML={{ __html: qr.svg }} />
      <a className={btnOutline} href={qr.endereco}><ExternalLink className="h-4 w-4" /> Abrir no autenticador</a>
      <button type="button" onClick={() => navigator.clipboard?.writeText(qr.chave).then(() => setCopiado(true))} aria-label="Copiar a chave para digitar no autenticador"
        className="flex min-h-11 items-center justify-between gap-2 rounded-[12px_3px_12px_12px] border-[1.5px] border-dashed border-violet px-3 py-2 text-left font-mono text-[13px] font-semibold break-all">
        <span>{qr.chave.replace(/(.{4})/g, "$1 ").trim()}</span>{copiado ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
      </button>
      <Erro texto={erro} />
      <label className="grid gap-1.5"><span className="text-sm font-medium">Código do autenticador</span>
        <CampoCodigo id="codigo2fa-novo" reserva={false} valor={codigo} setValor={(v) => { setCodigo(v); setErro(""); }} /></label>
      <button type="submit" disabled={loading} className={btnPrimary}><ShieldCheck className="h-4 w-4" /> {loading ? "Ativando…" : "Ativar duas etapas"}</button>
    </form>
  );
}

/** Meu perfil: cadastrar ou trocar de celular (pede a senha e, se já houver cadastro, o código atual). */
export function CartaoDuasEtapas() {
  const [info, setInfo] = useState<{ ativo: boolean; reserva: number; modo: string; admin?: boolean } | null>(null);
  const [passo, setPasso] = useState<"ver" | "confirmar" | "cadastrar">("ver");
  const [senha, setSenha] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  useEffect(() => { duasEtapas.resumo().then(setInfo).catch(() => setInfo(null)); }, []);
  const ativo = !!info?.ativo;
  const pedeCodigo = ativo && info?.modo !== "desligada"; // desligada: a senha basta para cadastrar outro celular
  if (info && info.admin === false) return null; // conta sem papel de administrador (artista antiga)
  return (
    <section className="panel space-y-4 p-5 sm:p-6">
      <h2 className="section-title flex items-center gap-2"><ShieldCheck className="h-5 w-5" /> Duas etapas</h2>
      {passo === "cadastrar" ? (
        <CadastroAutenticador credenciais={{ senha, codigo: pedeCodigo ? codigo : undefined }} aoFim={() => location.reload()} aoVoltar={() => setPasso("confirmar")} />
      ) : (
        <>
          <p className="text-sm text-ink-soft">{!info ? "Carregando…" : ativo ? `Ativo: você entra com a senha e o código do Google Authenticator. Restam ${info.reserva} códigos de reserva.` : "Ainda não cadastrado. As contas de administrador entram com senha e com o código do Google Authenticator."}</p>
          {passo === "ver" ? (
            <button type="button" className={`${btnOutline} sm:w-auto sm:px-5`} disabled={!info} onClick={() => setPasso("confirmar")}>{ativo ? "Trocar de celular ou gerar códigos novos" : "Cadastrar o celular"}</button>
          ) : (
            <div className="grid max-w-sm gap-3">
              <Erro texto={erro} />
              <label className="grid gap-1.5"><span className="text-sm font-medium">Sua senha</span><input type="password" autoComplete="current-password" className={inputCls} value={senha} onChange={(e) => setSenha(e.target.value)} /></label>
              {pedeCodigo && <label className="grid gap-1.5"><span className="text-sm font-medium">Código atual do autenticador (ou um de reserva)</span><input autoComplete="one-time-code" className={inputCls} value={codigo} onChange={(e) => setCodigo(e.target.value)} /></label>}
              <button type="button" className={btnPrimary} onClick={() => { if (!senha) return setErro("Digite a sua senha."); if (pedeCodigo && !codigo) return setErro("Digite o código atual ou um de reserva."); setErro(""); setPasso("cadastrar"); }}>Continuar</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
