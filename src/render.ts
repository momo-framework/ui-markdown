import { micromark } from 'micromark'
import { gfm, gfmHtml } from 'micromark-extension-gfm'

export interface MarkdownField {
  key: string
  label: string
}

const FIELD = /\{\{\s*([\w.]+)\s*\}\}/g

const SPECIAL = /[\\`*_{}[\]()#+\-.!|<>~]/g

export function renderMarkdown(text: string): string {
  return micromark(text, { extensions: [gfm()], htmlExtensions: [gfmHtml()] })
    .replaceAll('<a href=', '<a rel="noopener noreferrer" href=')
}

export function escapeMarkdown(text: string): string {
  return text.replace(SPECIAL, '\\$&').replace(/\r?\n/g, ' ')
}

export function fillMarkdown(text: string, values: Readonly<Record<string, string | number | null | undefined>>): string {
  return text.replace(FIELD, (whole, key: string) => {
    const value = values[key]
    return value === null || value === undefined ? whole : escapeMarkdown(String(value))
  })
}

export function markdownFields(text: string): string[] {
  return [...new Set([...text.matchAll(FIELD)].map(match => String(match[1])))]
}
