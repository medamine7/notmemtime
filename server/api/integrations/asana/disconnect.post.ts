import { asana } from '~~/server/services/asana'
import { clearSessionCookie } from '~~/server/utils/session-cookie'

export default defineEventHandler(async (event) => {
  const session = event.context.session
  if (!session) {
    throw createError({ statusCode: 401, statusMessage: 'Not connected' })
  }

  await asana.disconnect(session.id)
  clearSessionCookie(event)

  return { connected: [] }
})
