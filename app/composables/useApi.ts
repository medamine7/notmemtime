import { createApi } from '~/services/api'

export function useApi() {
  const fetch = useRequestFetch()
  return createApi(fetch)
}
