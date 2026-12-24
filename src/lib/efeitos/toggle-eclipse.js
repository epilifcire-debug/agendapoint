/**
 * Toggle Eclipse: switch de tema em que o sol vira eclipse e depois lua.
 * Tudo sai de um número só (p, de 0 a 1), então tocar anima e arrastar controla o eclipse com o dedo.
 * efcsys-skills → skills/efeitos-site. Estilos em toggle-eclipse.css. Sem dependência.
 *
 * toggleEclipse(botao, { escuro, onTema, onProgresso, duracao })
 *   onTema(escuro)     → no instante em que escurece/clareia: troque a classe .dark aqui
 *   onProgresso(p, n)  → opcional, a cada quadro (n = quanto já escureceu, 0 a 1)
 * Devolve { definir(escuro, animar = true), posicionar(p), destruir() }.
 * posicionar serve para dois switches na mesma tela andarem juntos (ver a demo).
 */
const C = 24; // centro do viewBox 48×48
const limitar = (v) => Math.min(1, Math.max(0, v));
/** 0 antes de a, 1 depois de b, suave no meio. */
const faixa = (p, a, b) => {
  const t = limitar((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const entre = (a, b, t) => a + (b - a) * t;
/** Demora mais nas pontas e no meio, para dar tempo de ver o anel. */
const ritmo = (t) => t - (0.8 * Math.sin(4 * Math.PI * t)) / (4 * Math.PI);

const circulo = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Círculo de raio R menos um círculo de raio r deslocado d para cima e à direita: anel → crescente. */
export function crescente(R, r, d) {
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  if (d + r <= R) return circulo(C, C, R) + circulo(C + d * ux, C + d * uy, r);
  const a = (d * d + R * R - r * r) / (2 * d);
  const h = Math.sqrt(Math.max(0, R * R - a * a));
  const ponto = (s) => `${(C + a * ux - s * h * uy).toFixed(3)} ${(C + a * uy + s * h * ux).toFixed(3)}`;
  return `M${ponto(1)}A${R} ${R} 0 ${a > 0 ? 1 : 0} 1 ${ponto(-1)}A${r} ${r} 0 ${a > d ? 1 : 0} 0 ${ponto(1)}Z`;
}

function raios(de, ate) {
  let d = "";
  for (let i = 0; i < 8; i++) {
    const x = Math.cos((i * Math.PI) / 4), y = Math.sin((i * Math.PI) / 4);
    d += `M${(C + x * de).toFixed(2)} ${(C + y * de).toFixed(2)}L${(C + x * ate).toFixed(2)} ${(C + y * ate).toFixed(2)}`;
  }
  return d;
}

const MOLDE = `
<span class="te-trilho te-dia"></span><span class="te-trilho te-noite"></span>
<svg class="te-fantasma te-fantasma-sol" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="4.5"/><path d="${raios(8.5, 11)}"/></svg>
<svg class="te-fantasma te-fantasma-lua" viewBox="0 0 48 48" aria-hidden="true"><path d="${crescente(9.5, 7.8, 5.2)}"/></svg>
<span class="te-botao">
  <span class="te-corpo"><span class="te-vidro te-dia"></span><span class="te-vidro te-noite"></span></span>
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <g data-te="halo" fill="none" style="stroke:var(--te-ouro);filter:blur(1.6px)"><circle cx="24" cy="24" r="10.6" stroke-width="4" opacity=".4"/></g>
    <path data-te="raios" fill="none" stroke-width="2" stroke-linecap="round"/>
    <circle data-te="disco" cx="24" cy="24"/>
    <path data-te="luz" fill-rule="evenodd"/>
    <g data-te="brilho" transform="translate(31 17)" fill="#fff"><circle r="3" opacity=".6" style="filter:blur(1.4px)"/><circle r="1.1"/><path d="M0-4Q.2-.2 4 0Q.2.2 0 4Q-.2.2-4 0Q-.2-.2 0-4Z" opacity=".8"/></g>
  </svg>
</span>`;

export function toggleEclipse(botao, { escuro = false, onTema, onProgresso, duracao = 1500 } = {}) {
  botao.innerHTML = MOLDE;
  botao.setAttribute("role", "switch");
  const parte = Object.fromEntries([...botao.querySelectorAll("[data-te]")].map((e) => [e.dataset.te, e]));
  const [fantasmaSol, fantasmaLua] = botao.querySelectorAll(".te-fantasma");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  let p = escuro ? 1 : 0;
  let alvo = p;
  let tema = escuro;
  let quadro = 0;
  let arrasto = null;
  let ignorarClique = false;

  const mistura = (a, b, t) => `color-mix(in srgb, var(${a}), var(${b}) ${(t * 100).toFixed(1)}%)`;

  function pintar(novo) {
    p = novo;
    const n = faixa(p, 0.12, 0.42);
    const s = botao.style;
    s.setProperty("--p", p.toFixed(4));
    s.setProperty("--n", n.toFixed(4));
    s.setProperty("--te-estica", (1 + 0.05 * Math.sin(Math.PI * p)).toFixed(4));
    fantasmaLua.style.opacity = 0.75 * (1 - faixa(p, 0.02, 0.18));
    fantasmaSol.style.opacity = 0.6 * faixa(p, 0.82, 0.98);

    // 1. o disco cresce e engole os raios, que acendem em dourado antes de sumir
    const rDisco = entre(5.6, 9.4, faixa(p, 0, 0.32));
    const ouro = faixa(p, 0.26, 0.36);
    parte.disco.setAttribute("r", rDisco);
    parte.disco.style.fill = mistura("--te-tinta", "--te-noite", n);
    parte.disco.style.opacity = 1 - faixa(p, 0.6, 0.78);
    parte.raios.setAttribute("d", raios(entre(9.2, 10.6, faixa(p, 0, 0.25)), entre(13.5, 10.8, faixa(p, 0.2, 0.42))));
    parte.raios.style.stroke = mistura("--te-tinta", "--te-ouro", ouro);
    parte.raios.style.opacity = 1 - faixa(p, 0.36, 0.43);

    // 2. anel do eclipse; 3. a sombra sai de lado e o anel vira lua crescente
    const saida = faixa(p, 0.6, 0.95);
    parte.luz.setAttribute("d", crescente(10, entre(9.5, 8.2, saida), 5.5 * saida));
    parte.luz.style.fill = mistura("--te-ouro", "--te-lua", faixa(p, 0.6, 0.8));
    parte.luz.style.opacity = faixa(p, 0.3, 0.4);
    parte.halo.style.opacity = faixa(p, 0.32, 0.46) * (1 - faixa(p, 0.6, 0.8));
    const flash = faixa(p, 0.42, 0.5) * (1 - faixa(p, 0.52, 0.62));
    parte.brilho.style.opacity = flash;
    parte.brilho.setAttribute("transform", `translate(31 17) scale(${entre(0.4, 1, flash).toFixed(3)})`);

    if (n >= 0.5 !== tema) {
      tema = !tema;
      botao.setAttribute("aria-checked", tema);
      onTema?.(tema);
    }
    onProgresso?.(p, n);
  }

  function ir(destino, animar = true) {
    cancelAnimationFrame(quadro);
    alvo = destino;
    const de = p;
    const dist = Math.abs(destino - de);
    if (!animar || calmo.matches || dist < 0.001) return pintar(destino);
    const inicio = performance.now();
    // percurso inteiro usa o ritmo do eclipse; retomada no meio só desacelera
    const curva = dist > 0.95 ? ritmo : (t) => 1 - (1 - t) ** 3;
    const tempo = duracao * Math.max(0.3, dist);
    const passo = (agora) => {
      const t = limitar((agora - inicio) / tempo);
      pintar(t < 1 ? entre(de, destino, curva(t)) : destino);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  }

  const ouvir = {
    pointerdown(e) {
      if (e.button !== 0) return;
      ignorarClique = false;
      arrasto = { x: e.clientX, p, moveu: false };
      botao.setPointerCapture(e.pointerId);
    },
    pointermove(e) {
      if (!arrasto) return;
      const dx = e.clientX - arrasto.x;
      if (!arrasto.moveu && Math.abs(dx) < 5) return;
      if (!arrasto.moveu) cancelAnimationFrame(quadro);
      arrasto.moveu = true;
      pintar(limitar(arrasto.p + dx / (botao.offsetHeight * 1.11)));
    },
    pointerup() {
      if (arrasto?.moveu) {
        ignorarClique = true;
        ir(p > 0.5 ? 1 : 0);
      }
      arrasto = null;
    },
    pointercancel() {
      if (arrasto?.moveu) ir(p > 0.5 ? 1 : 0);
      arrasto = null;
    },
    // toque, mouse, Enter e Espaço chegam todos aqui
    click(e) {
      // e.detail === 0 é teclado: nunca é o clique que sobra de um arrasto
      if (ignorarClique && e.detail !== 0) ignorarClique = false;
      else ir(alvo ? 0 : 1);
    },
  };
  for (const [tipo, fn] of Object.entries(ouvir)) botao.addEventListener(tipo, fn);

  botao.setAttribute("aria-checked", tema);
  pintar(p);

  return {
    definir(novo, animar = true) {
      if (!arrasto && alvo !== +novo) ir(+novo, animar);
    },
    posicionar(novo) {
      cancelAnimationFrame(quadro);
      alvo = Math.round(novo);
      pintar(novo);
    },
    destruir() {
      cancelAnimationFrame(quadro);
      for (const [tipo, fn] of Object.entries(ouvir)) botao.removeEventListener(tipo, fn);
      botao.innerHTML = "";
    },
  };
}
