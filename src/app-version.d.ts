declare const __APP_VERSION__: string;

interface Window {
  /** Fecha a abertura animada (Splash.tsx). semAnima: some na hora (login, erro, página pública). */
  __augSplashFim?: (semAnima?: boolean) => void;
}
