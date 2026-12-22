export interface Draft {
  text: string
  start: number
  end: number
}

export type Mark = 'bold' | 'italic' | 'strike' | 'code'

export type Block = 'heading' | 'bullet' | 'number' | 'task' | 'quote'

const MARKS: Record<Exclude<Mark, 'code'>, string> = { bold: '**', italic: '_', strike: '~~' }

const PREFIXES: Record<Block, string> = { heading: '## ', bullet: '- ', number: '1. ', task: '- [ ] ', quote: '> ' }

const LIST_ITEM = /^(\s*)(?:([-*+])(\s+\[[ xX]\])?|(\d+)([.)]))\s+/

function lineStart(text: string, at: number): number {
  return text.lastIndexOf('\n', at - 1) + 1
}

function lineEnd(text: string, at: number): number {
  const end = text.indexOf('\n', at)
  return end === -1 ? text.length : end
}

function rewrite(draft: Draft, change: (line: string, index: number) => string): Draft {
  const from = lineStart(draft.text, draft.start)
  const last = draft.end > draft.start && draft.text[draft.end - 1] === '\n' ? draft.end - 1 : draft.end
  const to = lineEnd(draft.text, last)
  const lines = draft.text.slice(from, to).split('\n')
  const changed = lines.map(change)
  const text = changed.join('\n')
  const place = (at: number) => {
    if (at > to) {
      return at + text.length - (to - from)
    }
    const index = draft.text.slice(from, at).split('\n').length - 1
    const before = (list: string[]) => from + list.slice(0, index).reduce((sum, line) => sum + line.length + 1, 0)
    const [line, now] = [lines[index], changed[index]] as [string, string]
    return before(changed) + Math.max(0, at - before(lines) + now.length - line.length)
  }
  return { text: draft.text.slice(0, from) + text + draft.text.slice(to), start: place(draft.start), end: place(draft.end) }
}

function wrapCode(draft: Draft): Draft {
  const chosen = draft.text.slice(draft.start, draft.end)
  const head = draft.text.slice(0, draft.start)
  const tail = draft.text.slice(draft.end)
  const [open, ticks] = (/(?<!`)(`+) ?$/.exec(head) ?? []) as [string?, string?]
  const [close, closing] = (/^ ?(`+)(?!`)/.exec(tail) ?? []) as [string?, string?]
  const runs = (chosen.match(/`+/g) ?? []).map(run => run.length)
  if (open && close && ticks === closing && !runs.includes((ticks as string).length)) {
    const start = draft.start - open.length
    return { text: head.slice(0, start) + chosen + tail.slice(close.length), start, end: start + chosen.length }
  }
  let length = 1
  while (runs.includes(length)) {
    length++
  }
  const pad = /^`|`$|^ .*\S.* $/.test(chosen) ? ' ' : ''
  const edge = '`'.repeat(length)
  const start = draft.start + length + pad.length
  return { text: `${head}${edge}${pad}${chosen}${pad}${edge}${tail}`, start, end: start + chosen.length }
}

export function wrap(draft: Draft, mark: Mark): Draft {
  if (mark === 'code') {
    return wrapCode(draft)
  }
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
  const own = PREFIXES[block]
  const marker = block === 'number' ? /^\d+\. / : own
  let marked = true
  rewrite(draft, (line) => {
    marked &&= typeof marker === 'string' ? line.startsWith(marker) : marker.test(line)
    return line
  })
  return rewrite(draft, (line, index) => {
    if (marked) {
      return line.replace(marker, '')
    }
    return block === 'number' ? `${index + 1}. ${line}` : own + line
  })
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

const depthOf = (line: string) => (/^ */.exec(line) as RegExpExecArray)[0].length

export function indent(draft: Draft, back: boolean): Draft | null {
  const from = lineStart(draft.text, draft.start)
  const line = draft.text.slice(from, lineEnd(draft.text, draft.start))
  const above = draft.text.slice(0, from).split('\n').filter(text => LIST_ITEM.test(`${text} `)).at(-1)
  const movable = back ? depthOf(line) > 0 : above !== undefined && depthOf(line) <= depthOf(above)
  return movable ? rewrite(draft, text => (back ? text.replace(/^ {1,2}/, '') : `  ${text}`)) : null
}
