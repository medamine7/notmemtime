import crypto from 'node:crypto'

const ASANA_AUTH_URL = 'https://app.asana.com/-/oauth_authorize'

export default defineEventHandler((event) => {
  const origin = getRequestURL(event).origin
  const redirectUri = `${origin}/api/integrations/asana/callback`

  deleteCookie(event, 'state')
  deleteCookie(event, 'code_verifier')

  const { asanaClientId } = useRuntimeConfig()

  const state = crypto.randomBytes(32).toString('hex')
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier, 'ascii')
    .digest('base64url')

  const url = new URL(ASANA_AUTH_URL)
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: asanaClientId,
    redirect_uri: redirectUri,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    scope: 'stories:read stories:write'
  })

  url.search = params.toString()

  setCookie(event, 'state', state, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/'
  })

  setCookie(event, 'code_verifier', codeVerifier, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/'
  })

  return sendRedirect(event, url.toString(), 302)
})
