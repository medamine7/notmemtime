import type { HTTPMethod } from 'h3'
import type { Connection } from '../db/schema'
import {
  findAsanaConnectionBySessionId,
  updateAccessToken,
  upsertConnection
} from '../repositories/connection.repository'
import { deleteSession } from '../repositories/session.repository'

async function refreshAccessToken(refreshToken: string) {
  const { asanaClientId, asanaClientSecret } = useRuntimeConfig()

  const payload = new URLSearchParams()
  payload.append('grant_type', 'refresh_token')
  payload.append('client_id', asanaClientId)
  payload.append('client_secret', asanaClientSecret)
  payload.append('refresh_token', refreshToken)

  return $fetch<{ access_token: string; expires_in: number; refresh_token?: string }>(
    'https://app.asana.com/-/oauth_token',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: payload
    }
  )
}

async function refreshIfExpired(connection: Connection) {
  if (connection.expiresAt >= new Date()) return connection.accessToken
  const { access_token, expires_in, refresh_token } = await refreshAccessToken(
    connection.refreshToken
  )
  const expiresAt = new Date(Date.now() + expires_in * 1000)
  await updateAccessToken(connection.id, access_token, expiresAt, refresh_token)
  return access_token
}

async function asanaFetch(
  sessionId: string,
  path: string,
  options: { method: HTTPMethod; body?: Record<string, unknown> }
) {
  const [connection] = await findAsanaConnectionBySessionId(sessionId)

  if (!connection) throw new Error('No connection found')

  const accessToken = await refreshIfExpired(connection)

  return $fetch(`https://app.asana.com/api/1.0${path}`, {
    method: options.method,
    body: options.body,
    headers: { Authorization: `Bearer ${accessToken}` }
  })
}

export const asana = {
  connect: (
    sessionId: string,
    tokens: { accessToken: string; refreshToken: string; expiresAt: Date }
  ) =>
    upsertConnection(
      sessionId,
      'asana',
      'asana',
      tokens.accessToken,
      tokens.refreshToken,
      tokens.expiresAt
    ),

  disconnect: (sessionId: string) => deleteSession(sessionId),

  createStory: (sessionId: string, taskGid: string, text: string) =>
    asanaFetch(sessionId, `/tasks/${taskGid}/stories`, {
      method: 'POST',
      body: { data: { text } }
    })
}
