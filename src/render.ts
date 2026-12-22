import { micromark, parse, postprocess, preprocess } from 'micromark'
import { gfm, gfmHtml } from 'micromark-extension-gfm'

export interface MarkdownField {
  key: string
  label: string
}

const FIELD = /(?<!\\)((?:\\\\)*)(\{\{\s*([\p{L}\p{N}_.]+)\s*\}\})/gu

const LINE_BREAK = /\r\n|[\n\v\f\r\u0085\u2028\u2029]/g

const CODE = new Set(['codeText', 'codeFenced', 'codeIndented'])

const MAYBE_CODE = /`|~~~|^(?: {4}| {0,3}\t)/m

const SPECIAL = /[\\`*_{}[\]()#+\-.!|<>~]/g

export type MarkdownValue = string | number | boolean | null | undefined

export function renderMarkdown(text: string): string {
  return micromark(text, { extensions: [gfm()], htmlExtensions: [gfmHtml()] })
    .replaceAll('<a href=', '<a rel="noopener noreferrer" href=')
}

export function escapeMarkdown(text: string): string {
  return text.replace(SPECIAL, '\\$&').replace(LINE_BREAK, ' ')
}

function codeIn(text: string): [number, number][] {
  if (!MAYBE_CODE.test(text)) {
    return []
  }
  const events = postprocess(parse({ extensions: [gfm()] }).document().write(preprocess()(text, undefined, true)))
  return events.filter(([kind, token]) => kind === 'enter' && CODE.has(token.type)).map(([, token]) => [token.start.offset, token.end.offset])
}

function replaceFields(text: string, replace: (whole: string, key: string) => string): string {
  if (text.search(FIELD) < 0) {
    return text
  }
  const code = codeIn(text)
  return text.replace(FIELD, (whole, slashes: string, field: string, key: string, at: number) => (
    code.some(([start, end]) => at >= start && at < end) ? whole : slashes + replace(field, key)
  ))
}

export function fillMarkdown(text: string, values: Readonly<Record<string, MarkdownValue>>): string {
  return replaceFields(text, (whole, key) => {
    const value = values[key]
    return value === null || value === undefined ? whole : escapeMarkdown(String(typeof value === 'boolean' ? Number(value) : value))
  })
}

export function markdownFields(text: string): string[] {
  const keys = new Set<string>()
  replaceFields(text, (whole, key) => {
    keys.add(key)
    return whole
  })
  return [...keys]
}
