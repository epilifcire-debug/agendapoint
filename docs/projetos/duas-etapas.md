# Duas etapas (Google Authenticator)
Status: programado e testado na branch `duas-etapas` (29/12/2026); falta publicar, o Eric cadastrar o celular e ligar `obrigatoria`

## Problema e objetivo
Regra do Eric (28/12/2026): Admin e Admin Master entram só com senha **e** código do Google Authenticator. Aqui todo tipo de conta é de administrador (Master, Produtor e Augustus/Point; também o "admin" antigo), então **todas** passam a usar as duas etapas. Conta só de artista (antiga), se existir, não muda. Mesmo modelo do Técnica Gestão (piloto).

## Como funciona
`DUAS_ETAPAS`: `opcional` (padrão), `obrigatoria`, `desligada` (emergência).
- `signInWithPassword` (usado por `/api/auth/entrar` e pelo login com o e-mail de contato): senha certa de conta cobrada não cria sessão; devolve `etapa` (`codigo` ou `cadastrar`) e um `etapa_token` (10 min) que o navegador guarda na aba (sessionStorage).
- `POST /api/auth/etapa/estado` (a página recarregou no meio), `POST /api/auth/etapa/confirmar`, `POST /api/auth/duas-etapas/iniciar`, `POST /api/auth/duas-etapas/ativar`, `GET /api/auth/duas-etapas`, `POST /api/auth/duas-etapas/zerar` (Master, para outra conta).
- `userFromToken` (caminho de toda rota e server function) recusa a sessão de conta cobrada que não nasceu com a segunda etapa. Ligar `obrigatoria` derruba as sessões antigas.
- Ativar derruba as outras sessões da pessoa e entra com uma sessão nova.
- Telas: passo do código no card do login (com "usar código de reserva"), cadastro com QR, "Abrir no autenticador" e chave para copiar; cartão em Meu perfil; etiqueta e botão "Zerar duas etapas" em Usuários.

## Regras
Iguais ao Técnica: TOTP SHA-1/6 números/30 s com um passo de tolerância e sem repetir passo; 5 erros matam a etapa; 10 erros em 15 min ou 30 em 24 h travam o autenticador (a reserva continua valendo); 8 códigos de reserva de uso único (só o hash no banco); segredo cifrado (AES-256-GCM) com o `APP_SECRET`; trocar de celular pede senha e código atual; ninguém zera o próprio cadastro.

## Dados
Coluna `sessoes.duas_etapas` (`db/schema.sql`) e tabelas `duas_etapas`, `codigos_reserva`, `etapas_pendentes` e `erros_2fa` no schema do app, criadas ao subir por `src/server/duasEtapas.server.ts`. Nada é apagado. Pacote novo: `uqr` (desenha o QR no servidor, sem dependências).

## Riscos e como voltar atrás
- Perdeu celular e reserva: o Master zera em Usuários. Master único: `DUAS_ETAPAS=desligada`, entrar, cadastrar de novo em Meu perfil e voltar a variável.
- Quem já tem a senha de uma conta sem cadastro pode cadastrar antes do dono: cadastrar logo depois de publicar.
- Trocar o `APP_SECRET` apaga os cadastros (e os links assinados de imagem, como já acontecia).
- Voltar ao deploy anterior é seguro: as tabelas novas ficam sem uso.

## Testes
`node --experimental-strip-types --test test/duasEtapas.test.mjs test/duasEtapas.api.test.mjs` com `TESTE_DB` e o build em `.output` (vetores da RFC 6238, regras no banco e a API nos três modos); `test/shim.test.ts` continua passando.
