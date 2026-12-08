export interface Draft {
  text: string
  start: number
  end: number
}

export type Mark = 'bold' | 'italic' | 'strike' | 'code'

export type Block = 'heading' | 'bullet' | 'number' | 'task' | 'quote'

const MARKS: Record<Mark, string> = { bold: '**', italic: '_', strike: '~~', code: '`' }

const PREFIXES: Record<Block, string> = { heading: '## ', bullet: '- ', number: '1. ', task: '- [ ] ', quote: '> ' }

const LIST_ITEM = /^(\s*)(?:([-*+])(\s+\[[ xX]\])?|(\d+)([.)]))\s+/

function firstLength(lines: string[]): number {
  return lines.slice(0, 1).join('').length
}

function lineStart(text: string, at: number): number {
  return text.lastIndexOf('\n', at - 1) + 1
}

function lineEnd(text: string, at: number): number {
  const end = text.indexOf('\n', at)
  return end === -1 ? text.length : end
}

export function wrap(draft: Draft, mark: Mark): Draft {
  const edge = MARKS[mark]
  const chosen = draft.text.slice(draft.start, draft.end)
  const before = draft.text.slice(draft.start - edge.length, draft.start)
  const after = draft.text.slice(draft.end, draft.end + edge.length)
  if (before === edge && after === edge) {
    return {
      text: draft.text.slice(0, draft.start - edge.length) + chosen + draft.text.slice(draft.end + edge.length),
      start: draft.start - edge.length,
      end: draft.end - edge.length,
    }
  }
  return {
    text: draft.text.slice(0, draft.start) + edge + chosen + edge + draft.text.slice(draft.end),
    start: draft.start + edge.length,
    end: draft.end + edge.length,
  }
}

export function prefix(draft: Draft, block: Block): Draft {
  const from = lineStart(draft.text, draft.start)
  const to = lineEnd(draft.text, draft.end)
  const lines = draft.text.slice(from, to).split('\n')
  const own = PREFIXES[block]
  const marked = lines.every(line => line.startsWith(own))
  const changed = lines.map((line, index) => {
    if (marked) {
      return line.slice(own.length)
    }
    return block === 'number' ? `${index + 1}. ${line}` : own + line
  })
  const text = changed.join('\n')
  const grown = text.length - (to - from)
  const first = firstLength(changed) - firstLength(lines)
  return {
    text: draft.text.slice(0, from) + text + draft.text.slice(to),
    start: Math.max(from, draft.start + first),
    end: draft.end + grown,
  }
}

export function insert(draft: Draft, piece: string, select: [number, number] = [piece.length, piece.length]): Draft {
  return {
    text: draft.text.slice(0, draft.start) + piece + draft.text.slice(draft.end),
    start: draft.start + select[0],
    end: draft.start + select[1],
  }
}

export function link(draft: Draft, address = 'https://'): Draft {
  const chosen = draft.text.slice(draft.start, draft.end)
  const piece = `[${chosen}](${address})`
  const at = chosen.length + 3
  return insert(draft, piece, chosen ? [at, at + address.length] : [1, 1])
}

export function block(draft: Draft, piece: string): Draft {
  const before = draft.text.slice(0, draft.start)
  const lead = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n'
  const whole = `${lead}${piece}\n`
  return insert(draft, whole, [whole.length, whole.length])
}

export function table(draft: Draft, columns: string[]): Draft {
  const head = `| ${columns.join(' | ')} |`
  const rule = `| ${columns.map(() => '---').join(' | ')} |`
  const row = `| ${columns.map(() => ' ').join(' | ')} |`
  return block(draft, [head, rule, row].join('\n'))
}

export function field(draft: Draft, key: string): Draft {
  return insert(draft, `{{${key}}}`)
}

export function continueList(draft: Draft): Draft | null {
  if (draft.start !== draft.end) {
    return null
  }
  const from = lineStart(draft.text, draft.start)
  const line = draft.text.slice(from, draft.start)
  const item = LIST_ITEM.exec(line)
  if (!item) {
    return null
  }
  if (line.slice(item[0].length).trim() === '') {
    return { text: draft.text.slice(0, from) + draft.text.slice(draft.start), start: from, end: from }
  }
  const [, indent, bullet, task, number, close] = item
  const next = bullet ? `${bullet}${task ? ' [ ]' : ''} ` : `${Number(number) + 1}${close} `
  return insert(draft, `\n${indent}${next}`)
}

export function indent(draft: Draft, back: boolean): Draft {
  const from = lineStart(draft.text, draft.start)
  const to = lineEnd(draft.text, draft.end)
  const lines = draft.text.slice(from, to).split('\n')
  const changed = lines.map(line => (back ? line.replace(/^ {1,2}/, '') : `  ${line}`))
  const text = changed.join('\n')
  const first = firstLength(changed) - firstLength(lines)
  return {
    text: draft.text.slice(0, from) + text + draft.text.slice(to),
    start: Math.max(from, draft.start + first),
    end: Math.max(from, draft.end + text.length - (to - from)),
  }
}
