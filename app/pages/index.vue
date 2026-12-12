<script setup lang="ts">
const toast = useToast()
const { $trpc } = useNuxtApp()
const loading = ref(false)

const start = async () => {
  try {
    loading.value = true
    const row = await $trpc.editor.create.mutate()
    await navigateTo(`/editor/${row.id}`)
  }
  catch (error) {
    console.error(error)
    toast.add({ title: 'Error creating document', color: 'error' })
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <UPageHero
    title="Edtr"
    description="A simple block editor with images, audio, video, PDFs and AI."
  >
    <template #links>
      <UButton
        label="Start editing"
        icon="i-lucide-square-pen"
        size="xl"
        :loading="loading"
        @click="start"
      />
    </template>
  </UPageHero>
</template>
