import { SESSION_COOKIE_NAME } from '../constants'
import { findSession } from '../repositories/session.repository'
import { clearSessionCookie } from '../utils/session-cookie'

export default defineEventHandler(async (event) => {
  const sessionId = getCookie(event, SESSION_COOKIE_NAME)
  if (!sessionId) return

  const [session] = await findSession(sessionId)
  if (!session || session.expiresAt < new Date()) {
    clearSessionCookie(event)
    return
  }

  event.context.session = session
})
