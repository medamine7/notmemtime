import type { PaginationParams } from '#shared/types'

export function useProjects(id: number, params: MaybeRefOrGetter<PaginationParams> = {}) {
  const api = useApi()

  return useAsyncData<Project[]>(
    () => createCacheKey('projects', id, toValue(params)),
    (_nuxtApp, { signal }) =>
      api.clients.getProjects(id, {
        params: toValue(params),
        signal
      }),
    {
      immediate: false,
      dedupe: 'defer',
      default: () => []
    }
  )
}
