export default defineEventHandler((event) => {
  const client = createClient()

  return client('/time-entries', {
    query: getQuery(event)
  })
})
