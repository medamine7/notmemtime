export const SESSION_MAX_AGE = 1000 * 60 * 60 * 24 * 30 // 30 days

export const SESSION_COOKIE_NAME = 'session'

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax' as const,
  path: '/'
}
