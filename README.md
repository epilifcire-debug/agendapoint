# Agenda Point do Ingresso

Plataforma de gestão e divulgação de agendas de artistas (Point do Ingresso), fora do Lovable.
**Stack:** TanStack Start (React 19, SSR) · Tailwind 4 · Postgres da Shard (banco efcsys) · Nitro (Node) · Docker · PWA instalável.
Padrão visual: design system "Point do Ingresso" (efcsys-skills `design-direction`) — Big Shoulders Display + Onest, cores do logo, o ingresso como elemento principal, tema claro/escuro.

## Rodar localmente

```bash
cp .env.example .env   # preencha
npm install
npm run dev            # http://localhost:3000
```

## Produção (Shard Cloud — Aplicação Node)

A Shard instala as dependências e roda `node index.js` (definido em `.shardcloud` e no `package.json`).
O `index.js` gera o build só quando o código ou as variáveis `VITE_*` mudam e depois sobe o servidor compilado.

1. Aplicação ligada a este repositório, branch `main`, **arquivo principal `index.js`**.
2. **Memória: 1024 MB.** O build usa ~860 MB no pico; o app rodando usa ~100 MB.
3. Variáveis (painel da Shard): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_URL`, `PORT=80`.
4. Domínio: `agenda.efcsys.com` → `APP_URL=https://agenda.efcsys.com`.

O `Dockerfile` continua disponível para hospedagens que usam Docker.

Teste local da imagem:
```bash
docker build -t agendapoint .
docker run --env-file .env -p 8080:80 agendapoint
```

## Banco (Postgres da Shard) — desde a v2.0.0

O app não usa mais o Supabase. Dados, login e imagens ficam no banco **efcsys** da Shard, no schema `agendapoint` (variável `DB_SCHEMA`).

- **Tabelas:** criadas sozinhas no início do app a partir de `db/schema.sql` (pode rodar de novo sem erro). As colunas são as mesmas do Supabase.
- **Login:** contas em `usuarios` (senha com bcrypt) e sessões em `sessoes`. Login por usuário ou e-mail, como antes. Rotas em `/api/auth/*` (`src/server/httpApi.server.ts`).
- **Imagens:** tabela `arquivos`; o navegador recebe links assinados `/api/arquivos/...` (`APP_SECRET`).
- **Código:** `src/server/pgClient.server.ts` tem a mesma forma do supabase-js (`from().select().eq()`, `auth.admin`, `storage`), então as funções do app seguem iguais. Sem RLS: cada função confere a permissão no servidor (`assertAdmin`, `assertArtistAccess`).
- **Admin Master:** na primeira subida, se não houver nenhum Master, o app cria `MASTER_EMAIL` com `MASTER_SENHA` (troca no 1º acesso).
- **Saúde:** `GET /api/saude` responde a versão e se o banco está ok.

### Copiar do Supabase antigo (uma vez)

Com `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` nas variáveis do app, rode dentro do app na Shard: `npm run importar`. Ele lê o Supabase só com GET, apaga o schema `agendapoint` e copia contas, tabelas e imagens, mostrando a conferência de cada uma. O Supabase não entrega senhas: cada conta entra com `SENHA_PROVISORIA` (padrão `123mudar`) e o Master com `MASTER_SENHA`, e todos criam a própria senha no 1º acesso. Depois, apague as duas variáveis do Supabase.

Testes do cliente do banco: `DATABASE_URL=... npx vite-node --config test/vite.test.config.ts test/shim.test.ts`.

A pasta `supabase/` ficou só como histórico do esquema antigo.

## Google Cloud (OPCIONAL — login com Google + Google Calendar)

Desligado por padrão: o app funciona só com o cadastro manual de shows. Para ligar, defina `VITE_GOOGLE_ENABLED=true` (build e execução), preencha as variáveis `GOOGLE_*` e `APP_USER_CONNECTION_KEY_SECRET`. O login com Google ficou desligado na v2.0.0 (só o Google Calendar usa o cliente OAuth).

Um único cliente OAuth "Aplicativo da Web" atende os dois usos:

- **URIs de redirecionamento autorizados**
  - `https://SEU-PROJETO.supabase.co/auth/v1/callback` (login com Google)
  - `https://agenda.efcsys.com/oauth/google/return` (Google Calendar)
  - `http://localhost:3000/oauth/google/return` (dev)
- Escopo do Calendar: `https://www.googleapis.com/auth/calendar.events`.
- Coloque Client ID/Secret em `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET`.
- Gere `APP_USER_CONNECTION_KEY_SECRET` (32 bytes base64). Os refresh tokens ficam cifrados (AES-256-GCM) em `app_user_connections`.

> Conexões do Calendar feitas pelo gateway do Lovable não funcionam aqui: o app avisa "precisa reconectar" e o administrador conecta de novo em **Configurações**.

## PWA

`public/manifest.webmanifest`, ícones circulares em `public/icons/`, `public/sw.js` (cache só de assets versionados e ícones; nunca de server functions/dados) e `public/offline.html`. Nova versão → aviso "Atualizar" (sem reload forçado).

---
by: efcsys — Desenvolvido por EFCsys • Todos os direitos reservados.
