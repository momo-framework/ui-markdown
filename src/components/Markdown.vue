<script setup lang="ts">
import { computed } from 'vue'
import { usePart } from '@momo-framework/ui'
import type { PassThrough } from '@momo-framework/ui'
import { fillMarkdown, renderMarkdown } from '../render.ts'

const props = defineProps<{
  value: string
  values?: Readonly<Record<string, string | number | null | undefined>>
  pt?: PassThrough<'root'>
  unstyled?: boolean
}>()

const part = usePart('markdown', props)

const html = computed(() => renderMarkdown(props.values ? fillMarkdown(props.value, props.values) : props.value))
</script>

<template>
  <div
    v-bind="part('root')"
    v-html="html"
  />
</template>
