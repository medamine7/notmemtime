<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const api = useApi()

useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} - NotMemTime` : 'NotMemTime'
  }
})

const open = ref(true)
const toast = useToast()

const items: NavigationMenuItem[] = [
  {
    label: 'Work management',
    icon: 'i-lucide-briefcase',
    to: 'work-management'
  },
  {
    label: 'Time tracking',
    icon: 'i-lucide-clock',
    to: 'time-tracking'
  }
]

const route = useRoute()

onMounted(async () => {
  const asanaStatus = route.query.asanaStatus as string | undefined
  if (!asanaStatus) return

  const isSuccess = asanaStatus === 'success'
  const color = isSuccess ? 'success' : 'error'
  const title = isSuccess ? 'Asana connected' : 'Asana access denied'
  const description = isSuccess
    ? 'You have successfully connected your Asana account.'
    : 'You need to grant access to your Asana account to use this feature.'

  toast.add({ title, description, color })

  const { asanaStatus: _, ...query } = route.query
  await navigateTo({ path: route.path, query }, { replace: true })
})

const title = computed(() => (route.meta.title as string) ?? '')

const active = ref()

const { data: session, refresh: refreshSession } = useAsyncData<{ connected: string[] }>(
  'session',
  (_nuxtApp, { signal }) => api.session.get({ signal }),
  { default: () => ({ connected: [] }) }
)

const isAsanaConnected = computed(() => session.value?.connected.includes('asana') ?? false)
const isDisconnecting = ref(false)

function connectAsana() {
  if (isAsanaConnected.value) return

  return api.asana.connect()
}

async function disconnectAsana() {
  if (!isAsanaConnected.value || isDisconnecting.value) return

  isDisconnecting.value = true

  try {
    await api.asana.disconnect()
    await refreshSession()
  } finally {
    isDisconnecting.value = false
  }
}
</script>

<template>
  <div class="flex h-svh overflow-hidden">
    <USidebar
      v-model:open="open"
      collapsible="icon"
      :ui="{
        container: 'h-full'
      }"
    >
      <template #header="{ state }">
        <UiAppLogo :small="state === 'collapsed'" class="w-8" />
      </template>

      <UNavigationMenu
        v-model="active"
        :items="items"
        orientation="vertical"
        :ui="{ link: 'p-1.5 overflow-hidden' }"
      />
    </USidebar>

    <div
      class="flex-1 flex flex-col overflow-hidden lg:peer-data-[variant=floating]:my-4 peer-data-[variant=inset]:m-4 lg:peer-data-[variant=inset]:not-peer-data-[collapsible=offcanvas]:ms-0 peer-data-[variant=inset]:rounded-xl peer-data-[variant=inset]:shadow-sm peer-data-[variant=inset]:ring peer-data-[variant=inset]:ring-default bg-default"
    >
      <div
        class="h-(--ui-header-height) border-b border-default shrink-0 flex items-center px-4 gap-4"
      >
        <UButton
          icon="i-lucide-panel-right"
          color="neutral"
          variant="ghost"
          aria-label="Toggle sidebar"
          @click="open = !open"
        />

        <h1 class="text-xl font-bold">
          {{ title }}
        </h1>
        <div class="ms-auto">
          <UTooltip v-if="!isAsanaConnected" text="Connect Asana">
            <UButton
              icon="i-lucide-link"
              class="bg-linear-to-r from-orange-500 to-rose-500 text-white"
              label="Connect Asana"
              @click="connectAsana"
            />
          </UTooltip>
          <UButton
            v-else
            icon="i-lucide-unlink"
            class="bg-linear-to-r from-orange-500 to-rose-500 text-white"
            label="Disconnect Asana"
            :loading="isDisconnecting"
            @click="disconnectAsana"
          />
        </div>
      </div>

      <div
        class="flex flex-col flex-1 p-4 bg-white dark:bg-default overflow-x-hidden overflow-y-auto"
      >
        <slot />
      </div>
    </div>
  </div>
</template>
