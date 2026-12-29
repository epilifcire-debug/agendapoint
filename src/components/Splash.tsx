import { AUG_PATH, AUG_POLY } from "@/components/brand";

/** Contorno do ícone na abertura do Android (o mesmo recorte medido no aparelho). */
const SELO = "M502.6 275.0L502.2 306.7L501.1 327.9L499.2 346.2L496.5 362.8L493.1 378.1L489.0 392.3L484.1 405.6L478.4 418.0L472.1 429.6L464.9 440.5L457.1 450.6L448.5 459.9L439.2 468.5L429.1 476.3L418.2 483.5L406.6 489.8L394.2 495.5L380.9 500.4L366.7 504.5L351.4 507.9L334.8 510.6L316.5 512.5L295.3 513.6L263.6 514.0L231.9 513.6L210.7 512.5L192.4 510.6L175.8 507.9L160.5 504.5L146.3 500.4L133.0 495.5L120.6 489.8L109.0 483.5L98.1 476.3L88.0 468.5L78.7 459.9L70.1 450.6L62.3 440.5L55.1 429.6L48.8 418.0L43.1 405.6L38.2 392.3L34.1 378.1L30.7 362.8L28.0 346.2L26.1 327.9L25.0 306.7L24.6 275.0L25.0 243.3L26.1 222.1L28.0 203.8L30.7 187.2L34.1 171.9L38.2 157.7L43.1 144.4L48.8 132.0L55.1 120.4L62.3 109.5L70.1 99.4L78.7 90.1L88.0 81.5L98.1 73.7L109.0 66.5L120.6 60.2L133.0 54.5L146.3 49.6L160.5 45.5L175.8 42.1L192.4 39.4L210.7 37.5L231.9 36.4L263.6 36.0L295.3 36.4L316.5 37.5L334.8 39.4L351.4 42.1L366.7 45.5L380.9 49.6L394.2 54.5L406.6 60.2L418.2 66.5L429.1 73.7L439.2 81.5L448.5 90.1L457.1 99.4L464.9 109.5L472.1 120.4L478.4 132.0L484.1 144.4L489.0 157.7L493.1 171.9L496.5 187.2L499.2 203.8L501.1 222.1L502.2 243.3Z";

/** Splash de abertura: continua a tela de abertura do sistema (mesmo fundo do manifest, mesmo ícone no mesmo lugar)
 *  e só acrescenta o nome, para parecer uma abertura só. Fica no HTML do servidor; SPLASH_SCRIPT decide se mostra. */
export function Splash() {
  return (
    <div id="aug-splash" aria-hidden>
      <svg viewBox="24.6 36 478 478" className="sp-logo">
        <defs>
          <linearGradient id="sp-g" gradientUnits="userSpaceOnUse" x1="-11" x2="539" y1="0" y2="0">
            <stop offset="0" stopColor="#e20b1d" />
            <stop offset="1" stopColor="#1a4fe5" />
          </linearGradient>
        </defs>
        <path fill="url(#sp-g)" d={SELO} />
        <path fill="none" stroke="#fff" strokeWidth="21" d={AUG_PATH} />
        <polygon fill="#fff" points={AUG_POLY} />
      </svg>
      <div className="sp-name">
        <span className="sp-mask"><span className="sp-title font-poster">Artistas</span></span>
        <span className="sp-line" />
        <span className="sp-sub">Augustus Produções</span>
      </div>
      {/* Só aparece depois de 10 s (CSS): funciona mesmo se o JavaScript não carregar. */}
      <a className="sp-retry" href="/dashboard">Demorou demais? Tentar de novo</a>
    </div>
  );
}

/**
 * Abertura do app já logado (regra EFCsys): só nas telas do painel. Aparece se a carga passar de 300 ms
 * (aberto pelo ícone do celular, ?source=pwa, aparece na hora para continuar a abertura do sistema)
 * e sai quando o painel está na tela (window.__augSplashFim, chamado pelo layout logado).
 * Login, erro e páginas públicas fecham sem animação. Quem pediu menos movimento não vê a abertura.
 */
export const SPLASH_SCRIPT = `(function(){try{if(!/^\\/(dashboard|agenda\\/?$|artistas\\/?$|profile|settings|usuarios|trocar-senha)/.test(location.pathname))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var h=document.documentElement,t0=Date.now(),pwa=/[?&]source=pwa/.test(location.search),fim=false;h.classList.add('splash');if(pwa)h.classList.add('splash-ja');var tira=function(){h.classList.remove('splash','splash-ja','splash-out')};window.__augSplashFim=function(semAnima){if(fim)return;fim=true;var dt=Date.now()-t0;if(semAnima||(!pwa&&dt<300))return tira();setTimeout(function(){h.classList.add('splash-out');setTimeout(tira,600)},Math.max(0,(pwa?1100:900)-dt))}}catch(e){}})();`;
