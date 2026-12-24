import type { PaginationParams } from '#shared/types'

export function useTasks(id: number, params: MaybeRefOrGetter<PaginationParams> = {}) {
  const api = useApi()

  return useAsyncData<Task[]>(
    () => createCacheKey('tasks', id, toValue(params)),
    (_nuxtApp, { signal }) =>
      api.projects.getTasks(id, {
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
