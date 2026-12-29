# Mapa de dados — Artistas da Augustus Produções (LGPD)

Padrão: efcsys-skills → skills/lgpd. Atualizado na v3.3.0 (29/12/2026). Banco: Postgres da Shard (banco efcsys, schema `agendapoint`).
Controlador: Augustus Produções (CNPJ e endereço a preencher). Contato de privacidade: o e-mail que o Master define em Configurações (tabela `configuracoes`, chave `contato_email`), mostrado no início, nos Termos e na Privacidade.

| Dado | Para quê | Base legal | Quem vê | Vai para onde | Apaga quando |
|---|---|---|---|---|---|
| Conta da equipe: nome, usuário, e-mail de contato (`usuarios.user_metadata`) | Entrar e identificar quem cadastrou cada show | Execução de contrato | Admin Master; a própria pessoa; o bot da Agenda lê o nome de quem cadastrou | Shard (banco); nome no grupo de WhatsApp da empresa, pelo bot | Quando o Master exclui a conta |
| WhatsApp da conta (`user_metadata.whatsapp`) | Mandar o código de recuperar a senha (só contas sem duas etapas) | Execução de contrato | Admin Master e a própria pessoa | Bot da Agenda (`/integracao/codigo-senha`), só na hora do código | Quando a pessoa apaga em Configurações ou a conta é excluída |
| Senha (`usuarios.encrypted_password`, bcrypt) | Entrar | Execução de contrato | Ninguém (só o hash) | Shard (banco) | Com a conta |
| Senha provisória (6 números) | Primeiro acesso ou senha redefinida sem WhatsApp | Execução de contrato | O Master vê uma vez | Shard (só o hash) | Vence em 48 h; trocada no primeiro acesso |
| Código de recuperar a senha (`codigos_senha`, só o HMAC) | Criar ou recuperar a senha | Execução de contrato | Ninguém | Shard (banco); o código em si vai só pelo WhatsApp | Vence em 10 min; a limpeza diária apaga depois de 1 dia |
| Duas etapas (`duas_etapas`, `codigos_reserva`, cifrados) | Proteger as contas de administrador e recuperar a senha pelo Authenticator | Execução de contrato e segurança | Ninguém | Shard (banco) | Ao zerar as duas etapas ou excluir a conta |
| Sessões (`sessoes`: hash do token, último uso) | Manter a pessoa logada | Execução de contrato | Ninguém | Shard (banco) | Ao sair, ao trocar a senha ou quando vencem (30 dias; limpeza diária) |
| Limites de tentativa (`limites`: IP ou login + contagem) | Barrar tentativa de senha e de código em sequência | Legítimo interesse (segurança) | Ninguém | Shard (banco) | Limpeza diária (mais de 1 dia) |
| Artista: nome artístico, gênero, cidade, bio, redes, fotos, telefone/WhatsApp/e-mail de contratação (`managed_artists`, `arquivos`) | Página pública e gestão da agenda | Execução de contrato (o artista autoriza a divulgação) | Público vê o que está publicado; contatos só se "mostrar contato" estiver ligado | Shard (banco e arquivos); bot lê nome e shows | Quando o Master exclui o artista |
| Shows (`managed_artist_events`) | Agenda pública e avisos no grupo da empresa | Execução de contrato | Público vê os publicados | Shard; bot avisa no grupo fechado | Quando o show é excluído |
| Google Calendar (`app_user_connections`, tokens cifrados) | Trazer shows do Google | Consentimento | Ninguém | Google | Ao desconectar; hoje desligado (`VITE_GOOGLE_ENABLED=false`) |
| Registros do servidor (IP, rota, erro) | Operar e proteger o serviço | Legítimo interesse | Equipe técnica | Logs da Shard | Pelo prazo de logs da Shard |

## Regras
- Log sem senha, código, telefone completo nem token (os logs do código usam só ids).
- Página pública nunca mostra o WhatsApp da conta da equipe; o contato do artista só aparece com `show_booking_contact`.
- Exclusão: o Master exclui a conta em Usuários (artistas passam ao Master antes) e o artista em Artistas. Pedido do titular pelo e-mail de contato (Configurações); atender em até 15 dias (art. 19).
- Visitantes não têm conta; não há cookie de propaganda nem analytics.
