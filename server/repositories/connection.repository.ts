import { db } from '../db'
import { connections } from '../db/schema'
import { eq, and } from 'drizzle-orm'

export function upsertConnection(
  sessionId: string,
  provider: string,
  externalUserId: string,
  accessToken: string,
  refreshToken: string,
  expiresAt: Date
) {
  return db
    .insert(connections)
    .values({
      sessionId,
      provider,
      externalUserId,
      accessToken,
      refreshToken,
      expiresAt
    })
    .onConflictDoUpdate({
      target: [connections.sessionId, connections.provider],
      set: {
        externalUserId,
        accessToken,
        refreshToken,
        expiresAt
      }
    })
}

export function findConnectionsBySessionId(sessionId: string) {
  return db.select().from(connections).where(eq(connections.sessionId, sessionId))
}

export function findAsanaConnectionBySessionId(sessionId: string) {
  return db
    .select()
    .from(connections)
    .where(and(eq(connections.sessionId, sessionId), eq(connections.provider, 'asana')))
}

export function updateAccessToken(
  id: string,
  accessToken: string,
  expiresAt: Date,
  refreshToken?: string
) {
  return db
    .update(connections)
    .set({
      accessToken,
      expiresAt,
      ...(refreshToken ? { refreshToken } : {})
    })
    .where(eq(connections.id, id))
}
