import type { Client as ClientModel, PaginationParams } from '#shared/types'

export function useClients(params: MaybeRefOrGetter<PaginationParams> = {}) {
  const api = useApi()

  return useAsyncData<ClientModel[]>(
    () => createCacheKey('clients', undefined, toValue(params)),
    (_nuxtApp, { signal }) =>
      api.clients.getAll({
        params: toValue(params),
        signal
      })
  )
}
