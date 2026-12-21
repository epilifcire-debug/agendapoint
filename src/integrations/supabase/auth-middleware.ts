import { createMiddleware } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

/**
 * Exige uma sessão válida (token do login próprio, no cabeçalho Authorization).
 * context.supabase é o cliente do banco (mesma forma do supabase-js) e
 * context.userId é a conta logada. Conta bloqueada ou sessão vencida não passa.
 */
export const requireSupabaseAuth = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const request = getRequest();
    if (!request?.headers) throw new Error('Unauthorized: No request headers available');

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) throw new Error('Unauthorized: No authorization header provided');
    const token = authHeader.slice(7).trim();
    if (!token) throw new Error('Unauthorized: No token provided');

    const { getSql } = await import('@/server/pg.server');
    const { userFromToken } = await import('@/server/authCore.server');
    const { createDbClient } = await import('@/server/pgClient.server');
    const row = await userFromToken(await getSql(), token);
    if (!row) throw new Error('Unauthorized: Invalid token');

    return next({
      context: {
        supabase: createDbClient(),
        userId: row.id as string,
        claims: { sub: row.id as string, email: row.email as string },
      },
    });
  },
);
