import type { PaginationParams } from '#shared/types'

export function useTimeEntries(params: MaybeRefOrGetter<PaginationParams> = {}) {
  const api = useApi()

  return useAsyncData<TimeEntry[]>(
    () => createCacheKey('timeEntries', undefined, toValue(params)),
    (_nuxtApp, { signal }) =>
      api.timeEntries.getAll({
        params: toValue(params),
        signal
      }),
    {
      dedupe: 'defer',
      default: () => []
    }
  )
}
