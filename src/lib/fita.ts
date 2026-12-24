/**
 * Transição "fita" (login do Artistas da Augustus): a fita da logo se desenha grossa até cobrir a tela,
 * a logo é desenhada no meio, a tela troca por baixo e a fita sai pelo mesmo caminho.
 * Tipo próprio deste app na tabela "Transições de login" do efcsys-skills (skills/efeitos-site).
 *   await fita(() => navigate({ to: "/dashboard" }))   // tela cheia
 *   await fita(() => setModo("x"), cartao)              // só dentro do cartão
 * Se onMeio devolver uma Promise, a fita espera cobrindo a tela até ela terminar.
 */
const D =
  "M225.5 225V171H405.5V303A80.5 80.5 0 0 1 325 383.5H205A80.5 80.5 0 0 1 124.5 303V296A80.5 80.5 0 0 1 205 215.5H353.5V303A32.5 32.5 0 0 1 321 335.5H205A32.5 32.5 0 0 1 172.5 303V293A32.5 32.5 0 0 1 205 260.5H416";
const BLOCO = "390,181 416,181 416,271 343,271 343,205 368,205";

let correndo = false;

export async function fita(onMeio: () => unknown, alvo?: HTMLElement) {
  if (correndo) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await onMeio();
    return;
  }
  correndo = true;
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:${alvo ? "absolute" : "fixed"};inset:0;z-index:80;pointer-events:none`;
  const selo = alvo ? 64 : 110;
  // miolo da fita com "slice": a parte visível fica toda dentro do que o traço grosso cobre
  el.innerHTML = `<svg viewBox="140 180 250 190" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="fita-g" gradientUnits="userSpaceOnUse" y1="0" y2="0"><stop offset="0" stop-color="#e20b1d"/><stop offset="1" stop-color="#1a4fe5"/></linearGradient></defs><path d="${D}" fill="none" stroke="url(#fita-g)" stroke-width="140" stroke-miterlimit="4"/></svg>
<svg viewBox="108 155 314 245" class="aug-logo" style="position:absolute;left:50%;top:50%;width:${selo}px;transform:translate(-50%,-50%);color:#fff"><path d="${D}"/><polygon points="${BLOCO}" style="opacity:0"/></svg>`;
  (alvo ?? document.body).appendChild(el);
  try {
    const [faixa, logo] = [...el.querySelectorAll("path")] as SVGPathElement[];
    const bloco = el.querySelector("polygon") as SVGPolygonElement;
    // degradê do vermelho ao azul só na largura que aparece (no celular o "slice" corta as laterais)
    const r = el.getBoundingClientRect();
    const vis = Math.min(250, (190 * r.width) / Math.max(1, r.height));
    const g = el.querySelector("linearGradient")!;
    g.setAttribute("x1", String(265 - vis / 2));
    g.setAttribute("x2", String(265 + vis / 2));

    const tam = faixa.getTotalLength();
    const tl = logo.getTotalLength();
    faixa.style.strokeDasharray = logo.style.strokeDasharray = `${tam} ${tam}`;
    logo.style.strokeDasharray = `${tl} ${tl}`;
    logo.style.strokeDashoffset = String(tl);
    const t = alvo ? 480 : 640;
    const easing = "cubic-bezier(.7,0,.3,1)";
    const opts = { duration: t, easing, fill: "forwards" as const };
    await faixa.animate([{ strokeDashoffset: tam }, { strokeDashoffset: 0 }], opts).finished;
    const desenho = logo.animate([{ strokeDashoffset: tl }, { strokeDashoffset: 0 }], { duration: alvo ? 320 : 560, easing, fill: "forwards" }).finished.then(
      () => bloco.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: "forwards" }).finished,
    );
    await Promise.all([Promise.resolve(onMeio()), desenho]);
    await new Promise((ok) => setTimeout(ok, alvo ? 60 : 180));
    el.lastElementChild!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    await faixa.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -tam }], opts).finished;
  } finally {
    el.remove();
    correndo = false;
  }
}
