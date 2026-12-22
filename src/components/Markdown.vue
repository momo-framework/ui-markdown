<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { usePart } from '@momo-framework/ui'
import type { PassThrough } from '@momo-framework/ui'
import { fillMarkdown, renderMarkdown } from '../render.ts'
import type { MarkdownValue } from '../render.ts'

const props = defineProps<{
  value: string
  values?: Readonly<Record<string, MarkdownValue>>
  pt?: PassThrough<'root'>
  unstyled?: boolean
}>()

const part = usePart('markdown', props)

const FRAME = 8
const LONGEST_WAIT = 400

let cost = 0
let waiting: ReturnType<typeof setTimeout> | undefined

function render(): string {
  const started = performance.now()
  const made = renderMarkdown(props.values ? fillMarkdown(props.value, props.values) : props.value)
  cost = performance.now() - started
  return made
}

const html = ref(render())

function refresh() {
  html.value = render()
}

watch(() => [props.value, props.values], () => {
  clearTimeout(waiting)
  if (cost <= FRAME) {
    refresh()
  }
  else {
    waiting = setTimeout(refresh, Math.min(LONGEST_WAIT, cost * 2))
  }
}, { deep: true })

onBeforeUnmount(() => clearTimeout(waiting))
</script>

<template>
  <div
    v-bind="part('root')"
    v-html="html"
  />
</template>
