import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { THEME_SCRIPT, logoUrl } from "@/components/brand";
import { PwaRegister } from "@/components/PwaRegister";
import { ErrorScreen } from "@/components/ErrorScreen";
import { Splash, SPLASH_SCRIPT } from "@/components/Splash";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { supabase } from "@/integrations/supabase/client";

function NotFoundComponent() {
  return <ErrorScreen kind="not-found" />;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <ErrorScreen
      kind="error"
      detail={error instanceof Error ? error.message : String(error)}
      actions={
        <>
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-12 items-center rounded-[12px_3px_12px_12px] bg-white px-5 font-medium text-[#14141a] hover:bg-white/90"
          >
            Tentar novamente
          </button>
          <a href="/" className="pi-ghost h-12 px-5">Voltar ao início</a>
        </>
      }
    />
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#f4f5f8" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Artistas Augustus" },
      { name: "application-name", content: "Artistas Augustus" },
      { title: "Artistas da Augustus Produções — Plataforma de agenda de artistas" },
      {
        name: "description",
        content:
          "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos, com informações profissionais, contatos e links para redes sociais.",
      },
      { property: "og:title", content: "Artistas da Augustus Produções — Plataforma de agenda de artistas" },
      {
        property: "og:description",
        content:
          "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Artistas da Augustus Produções" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg?v=3.1.0" },
      { rel: "icon", type: "image/x-icon", sizes: "16x16 32x32 48x48", href: "/favicon.ico?v=3.1.0" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icons/icon-192.png?v=3.1.0" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon.png?v=3.1.0" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png?v=3.1.0" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        <Splash />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster richColors position="top-center" toastOptions={{ className: "font-sans" }} />
      <PwaRegister />
    </QueryClientProvider>
  );
}
