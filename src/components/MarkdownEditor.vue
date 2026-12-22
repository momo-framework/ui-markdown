<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Button, Icon, Menu, Tabs, Text, Textarea, Toolbar, Tooltip, usePart } from '@momo-framework/ui'
import type { MenuItem, PassThrough, TabItem } from '@momo-framework/ui'
import { block, continueList, field, indent, link, prefix, table, wrap } from '../edit.ts'
import type { Block, Draft, Mark } from '../edit.ts'
import { ICONS } from '../icons.ts'
import { useMarkdownText } from '../messages.ts'
import type { MarkdownMessage } from '../messages.ts'
import type { MarkdownField } from '../render.ts'
import Markdown from './Markdown.vue'

type View = 'write' | 'preview'

type Tool = { key: MarkdownMessage, icon: keyof typeof ICONS, shortcut?: string, run: (draft: Draft) => Draft }

const props = withDefaults(defineProps<{
  fields?: MarkdownField[]
  samples?: Readonly<Record<string, string | number | null | undefined>>
  rows?: number
  id?: string
  invalid?: boolean
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  pt?: PassThrough<'root' | 'toolbar' | 'input' | 'preview'>
  unstyled?: boolean
}>(), { fields: () => [], samples: undefined, rows: 12, id: undefined, invalid: undefined, disabled: undefined, required: undefined })

const model = defineModel<string>({ default: '' })

const part = usePart('markdown-editor', props)
const t = useMarkdownText()
const view = ref<View>('write')
const root = ref<HTMLElement>()

const views = computed<TabItem<View>[]>(() => [
  { value: 'write', label: t('write') },
  { value: 'preview', label: t('preview') },
])

const marked = (mark: Mark) => (draft: Draft) => wrap(draft, mark)
const lined = (kind: Block) => (draft: Draft) => prefix(draft, kind)

const tools = computed<Tool[][]>(() => [
  [
    { key: 'heading', icon: 'heading', run: lined('heading') },
    { key: 'bold', icon: 'bold', shortcut: 'b', run: marked('bold') },
    { key: 'italic', icon: 'italic', shortcut: 'i', run: marked('italic') },
    { key: 'strike', icon: 'strike', run: marked('strike') },
  ],
  [
    { key: 'bullet', icon: 'bullet', run: lined('bullet') },
    { key: 'number', icon: 'number', run: lined('number') },
    { key: 'task', icon: 'task', run: lined('task') },
  ],
  [
    { key: 'quote', icon: 'quote', run: lined('quote') },
    { key: 'code', icon: 'code', shortcut: 'e', run: marked('code') },
    { key: 'link', icon: 'link', shortcut: 'k', run: draft => link(draft) },
    { key: 'table', icon: 'table', run: draft => table(draft, [`${t('column')} 1`, `${t('column')} 2`]) },
    { key: 'rule', icon: 'rule', run: draft => block(draft, '---') },
  ],
])

const shortcuts = computed(() => new Map(tools.value.flat().flatMap(tool => (tool.shortcut ? [[tool.shortcut, tool] as const] : []))))

const fieldItems = computed<MenuItem[]>(() => props.fields.map(f => ({ label: f.label, shortcut: `{{${f.key}}}`, onSelect: () => apply(draft => field(draft, f.key)) })))

const locked = computed(() => props.disabled === true || props.readonly === true)

function area(): HTMLTextAreaElement {
  return root.value?.querySelector('textarea') as HTMLTextAreaElement
}

async function apply(change: (draft: Draft) => Draft) {
  const input = area()
  const next = change({ text: model.value, start: input.selectionStart, end: input.selectionEnd })
  model.value = next.text
  await nextTick()
  input.focus()
  input.setSelectionRange(next.start, next.end)
}

let released = false

function key(event: KeyboardEvent) {
  if (locked.value || event.isComposing) {
    return
  }
  const leaving = released
  released = event.key === 'Escape' || (released && event.key === 'Shift')
  const own = event.ctrlKey || event.metaKey
  const tool = own && !event.altKey ? shortcuts.value.get(event.key.toLowerCase()) : undefined
  if (tool) {
    event.preventDefault()
    void apply(tool.run)
    return
  }
  const input = event.target as HTMLTextAreaElement
  const draft = { text: model.value, start: input.selectionStart, end: input.selectionEnd }
  if (event.key === 'Enter' && !event.shiftKey && !own) {
    const next = continueList(draft)
    if (next) {
      event.preventDefault()
      void apply(() => next)
    }
    return
  }
  if (event.key === 'Tab' && !own && !leaving && continueList({ ...draft, start: draft.end }) !== null) {
    const next = indent(draft, event.shiftKey)
    if (next) {
      event.preventDefault()
      void apply(() => next)
    }
  }
}
</script>

<template>
  <div
    ref="root"
    v-bind="part('root', { view, invalid, disabled })"
  >
    <Tabs
      v-model="view"
      :items="views"
      :label="t('toolbar')"
    >
      <template #default="{ value }">
        <template v-if="value === 'write'">
          <Toolbar
            v-if="!locked"
            v-bind="part('toolbar')"
            :label="t('toolbar')"
          >
            <template
              v-for="(group, index) in tools"
              :key="index"
            >
              <span
                v-if="index > 0"
                data-part="separator"
                aria-hidden="true"
              />
              <Tooltip
                v-for="tool in group"
                :key="tool.key"
                :text="t(tool.key)"
              >
                <Button
                  variant="ghost"
                  tone="neutral"
                  size="sm"
                  square
                  :aria-label="t(tool.key)"
                  :aria-keyshortcuts="tool.shortcut ? `Control+${tool.shortcut.toUpperCase()}` : undefined"
                  @mousedown.prevent
                  @click="apply(tool.run)"
                >
                  <Icon :name="ICONS[tool.icon]" />
                </Button>
              </Tooltip>
            </template>
            <template v-if="fields.length">
              <span
                data-part="separator"
                aria-hidden="true"
              />
              <Menu
                :items="fieldItems"
                :label="t('field')"
                placement="bottom-start"
              >
                <template #trigger="{ props: trigger }">
                  <Button
                    v-bind="trigger"
                    variant="ghost"
                    tone="neutral"
                    size="sm"
                    @mousedown.prevent
                  >
                    <template #leading>
                      <Icon :name="ICONS.field" />
                    </template>
                    {{ t('field') }}
                  </Button>
                </template>
              </Menu>
            </template>
          </Toolbar>
          <Textarea
            :id="id"
            v-model="model"
            v-bind="part('input')"
            :rows="rows"
            :invalid="invalid"
            :disabled="disabled"
            :readonly="readonly"
            :required="required"
            spellcheck="true"
            :aria-description="locked ? undefined : t('leave')"
            @keydown="key"
          />
        </template>
        <div
          v-else
          v-bind="part('preview')"
        >
          <Markdown
            v-if="model.trim()"
            :value="model"
            :values="samples"
          />
          <Text
            v-else
            tone="muted"
          >
            {{ t('empty') }}
          </Text>
        </div>
      </template>
    </Tabs>
  </div>
</template>
