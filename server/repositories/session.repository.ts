import { eq } from 'drizzle-orm'
import { db } from '../db'
import { sessions } from '../db/schema'
import { SESSION_MAX_AGE } from '../constants'

export function findSession(id: string) {
  return db.select().from(sessions).where(eq(sessions.id, id))
}

export function createSession() {
  return db
    .insert(sessions)
    .values({ expiresAt: new Date(Date.now() + SESSION_MAX_AGE) })
    .returning({ id: sessions.id, expiresAt: sessions.expiresAt })
}

export function deleteSession(id: string) {
  return db.delete(sessions).where(eq(sessions.id, id))
}
