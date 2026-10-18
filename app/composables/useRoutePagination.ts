const PER_PAGE_OPTIONS = [10, 25, 50, 100] as const

function toPositiveInt(value: unknown, fallback: number) {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

export function useRoutePagination() {
  const route = useRoute()
  const router = useRouter()

  function setQuery(page: number, perPage: number) {
    return router.replace({
      query: {
        ...route.query,
        page: String(page),
        perPage: String(perPage)
      }
    })
  }

  const perPage = computed({
    get: () => {
      const value = toPositiveInt(route.query.perPage, 10)
      const option = value as (typeof PER_PAGE_OPTIONS)[number]
      return PER_PAGE_OPTIONS.includes(option) ? value : 10
    },
    set: (value: number) => {
      setQuery(1, value)
    }
  })

  const page = computed({
    get: () => toPositiveInt(route.query.page, 1),
    set: (value: number) => {
      void setQuery(value, perPage.value)
    }
  })

  return {
    page,
    perPage
  }
}
