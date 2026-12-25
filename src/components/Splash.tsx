import { AUG_PATH, AUG_POLY } from "@/components/brand";

/** Splash de abertura: fita desenhada em degradê, selo, nome e saída para cima.
 *  Fica no HTML do servidor para aparecer antes do app carregar; SPLASH_SCRIPT decide se mostra. */
export function Splash() {
  return (
    <div id="aug-splash" aria-hidden>
      <div className="sp-mark">
        <span className="sp-tile" />
        <svg viewBox="108 155 314 245" className="sp-logo">
          <defs>
            <linearGradient id="sp-g" gradientUnits="userSpaceOnUse" x1="108" x2="422" y1="0" y2="0">
              <stop offset="0" stopColor="#e20b1d" />
              <stop offset="1" stopColor="#1a4fe5" />
            </linearGradient>
          </defs>
          <path className="sp-ribbon" d={AUG_PATH} />
          <path className="sp-white" d={AUG_PATH} />
          <polygon className="sp-poly" points={AUG_POLY} />
        </svg>
      </div>
      <div className="sp-name">
        <span className="sp-mask"><span className="sp-title font-poster">Artistas</span></span>
        <span className="sp-line" />
        <span className="sp-sub">Augustus Produções</span>
      </div>
    </div>
  );
}

// shortcut: mostra uma vez por sessão do navegador (e sempre que o PWA abre do zero); páginas públicas dos fãs não têm splash.
export const SPLASH_SCRIPT = `(function(){try{var p=location.pathname;if(/^\\/(a\\/|artistas\\/|agenda\\/compartilhada|privacidade|termos|oauth)/.test(p))return;if(sessionStorage.getItem('aug-splash'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;sessionStorage.setItem('aug-splash','1');var h=document.documentElement;h.classList.add('splash');setTimeout(function(){h.classList.add('splash-out')},2550);setTimeout(function(){h.classList.remove('splash','splash-out')},3150)}catch(e){}})();`;
