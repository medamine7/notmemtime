import { createSession } from '~~/server/repositories/session.repository'
import { asana } from '~~/server/services/asana'
import { setSessionCookie } from '~~/server/utils/session-cookie'

const ASANA_TOKEN_URL = 'https://app.asana.com/-/oauth_token'

export default defineEventHandler(async (event) => {
  const { asanaClientId, asanaClientSecret } = useRuntimeConfig()

  const origin = getRequestURL(event).origin
  const redirectUri = `${origin}/api/integrations/asana/callback`

  const query = getQuery(event)
  const { code, state, error } = query

  if (error) {
    return sendRedirect(event, `/time-tracking?asanaStatus=access_denied`, 302)
  }

  if (!code || !state) {
    return sendError(
      event,
      createError({ statusCode: 400, statusMessage: 'Missing code or state' })
    )
  }

  const stateCookie = getCookie(event, 'state')
  if (stateCookie !== state) {
    return sendError(event, createError({ statusCode: 400, statusMessage: 'Invalid state' }))
  }

  const codeVerifierCookie = getCookie(event, 'code_verifier')
  if (!codeVerifierCookie) {
    return sendError(
      event,
      createError({ statusCode: 400, statusMessage: 'Missing code verifier' })
    )
  }

  const payload = new URLSearchParams()
  payload.append('grant_type', 'authorization_code')
  payload.append('client_id', asanaClientId)
  payload.append('client_secret', asanaClientSecret)
  payload.append('code', String(code))
  payload.append('redirect_uri', redirectUri)
  payload.append('code_verifier', codeVerifierCookie)

  const response = await $fetch(ASANA_TOKEN_URL, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    method: 'POST',
    body: payload
  }).catch((err: { response?: { statusText?: string } }) => {
    throw createError({
      statusCode: 400,
      statusMessage: err.response?.statusText || 'Asana token exchange failed'
    })
  })

  const { access_token, refresh_token, expires_in } = response as {
    access_token: string
    refresh_token: string
    expires_in: number
  }

  if (!access_token || !refresh_token) {
    return sendError(
      event,
      createError({ statusCode: 400, statusMessage: 'Missing access token or refresh token' })
    )
  }

  deleteCookie(event, 'state', { path: '/' })
  deleteCookie(event, 'code_verifier', { path: '/' })

  const session = event.context.session ?? (await createSession())[0]!
  await asana.connect(session.id, {
    accessToken: access_token,
    refreshToken: refresh_token,
    expiresAt: new Date(Date.now() + expires_in * 1000)
  })

  setSessionCookie(event, session.id, session.expiresAt)

  return sendRedirect(event, '/time-tracking?asanaStatus=success', 302)
})
