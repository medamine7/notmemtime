import type { H3Event } from 'h3'
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from '../constants'

export function setSessionCookie(event: H3Event, sessionId: string, expiresAt: Date) {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))

  setCookie(event, SESSION_COOKIE_NAME, sessionId, {
    ...SESSION_COOKIE_OPTIONS,
    maxAge,
    expires: expiresAt
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS)
}
