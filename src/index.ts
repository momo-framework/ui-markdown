import type { App, Plugin } from 'vue'
import Markdown from './components/Markdown.vue'
import MarkdownEditor from './components/MarkdownEditor.vue'

declare module '@momo-framework/ui' {
  interface PartNames {
    'markdown': 'root'
    'markdown-editor': 'root' | 'toolbar' | 'input' | 'preview'
  }
}

export const components = { Markdown, MarkdownEditor }

export interface MomoMarkdownOptions {
  prefix?: string
}

export const MomoMarkdown: Plugin<[MomoMarkdownOptions?]> = {
  install(app: App, options: MomoMarkdownOptions = {}) {
    const prefix = options.prefix ?? 'M'
    for (const [name, component] of Object.entries(components)) {
      app.component(`${prefix}${name}`, component)
    }
  },
}

export default MomoMarkdown

export { Markdown, MarkdownEditor }
export { escapeMarkdown, fillMarkdown, markdownFields, renderMarkdown } from './render.ts'
export type { MarkdownField, MarkdownValue } from './render.ts'
