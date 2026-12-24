import { findConnectionsBySessionId } from '../../repositories/connection.repository'

export default defineEventHandler(async (event) => {
  const session = event.context.session
  if (!session) return { connected: [] }

  const rows = await findConnectionsBySessionId(session.id)
  return { connected: rows.map((row) => row.provider) }
})
