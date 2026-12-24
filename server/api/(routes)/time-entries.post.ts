import { asana } from '~~/server/services/asana'

const TASK_GID = '1219611553897049'

const formatDate = (iso: string) => {
  return new Date(iso).toLocaleString('en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'UTC'
  })
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const client = createClient()

  const entry = await client<TimeEntry>('/time-entries', {
    method: 'POST',
    body
  })

  const sessionId = event.context.session?.id
  if (sessionId) {
    const start = formatDate(entry.start)
    const end = formatDate(entry.end)

    const message = `New time entry: ${start} - ${end}.\nComment: ${body.comment}`

    await asana.createStory(sessionId, TASK_GID, message)
  }

  return entry
})
