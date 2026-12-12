<script setup lang="ts">
import type { JSONContent } from '@tiptap/core'
import type { JEventSave } from '~/components/JEditor.vue'

const toast = useToast()
const route = useRoute()
const { $trpc } = useNuxtApp()
const id = route.params.id as string

const { data, error } = await useAsyncData(`content-${id}`,
  () => $trpc.editor.get.query({ id }))
if (error.value) console.error(error.value)

const content = ref<JSONContent>(data.value?.body ?? { type: 'doc', content: [] })

const save = async (payload: JEventSave) => {
  try {
    await $trpc.editor.update.mutate({ id: payload.id, body: payload.content })
    toast.add({ title: 'Content saved', color: 'primary', duration: 1000 })
  }
  catch (error) {
    console.error(error)
    toast.add({ title: 'Error saving content', color: 'error' })
  }
}
</script>

<template>
  <main class="flex h-dvh flex-col p-2 sm:p-4">
    <!-- card fills the screen; only the body scrolls -->
    <UCard
      class="flex min-h-0 flex-1 flex-col"
      :ui="{ body: 'p-0 flex-1 min-h-0 overflow-y-auto', description: 'truncate' }"
      title="Editor"
      :description="`editor: ${data?.id ?? '-'}`"
    >
      <JEditor
        v-if="data"
        :id="data.id"
        v-model="content"
        @save="save"
      />
    </UCard>
  </main>
</template>
