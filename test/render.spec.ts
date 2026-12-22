import { describe, expect, it } from 'vitest'
import type { MarkdownValue } from '../src/render.ts'
import { escapeMarkdown, fillMarkdown, markdownFields, renderMarkdown } from '../src/render.ts'
import shared from './fields.json'

describe('rendering markdown', () => {
  it.each([
    ['# Consent', '<h1>Consent</h1>'],
    ['**bold** and _italic_', '<p><strong>bold</strong> and <em>italic</em></p>'],
    ['- one\n- two', '<ul>\n<li>one</li>\n<li>two</li>\n</ul>'],
    ['1. first\n2. second', '<ol>\n<li>first</li>\n<li>second</li>\n</ol>'],
    ['> said', '<blockquote>\n<p>said</p>\n</blockquote>'],
    ['`code`', '<p><code>code</code></p>'],
    ['```\nlet a\n```', '<pre><code>let a\n</code></pre>'],
    ['---', '<hr />'],
  ])('follows CommonMark for %j', (text, html) => {
    expect(renderMarkdown(text)).toBe(html)
  })

  it('reads the tables, task lists, strikethrough and bare links of GFM', () => {
    expect(renderMarkdown('| a | b |\n| --- | --- |\n| 1 | 2 |')).toContain('<table>')
    expect(renderMarkdown('- [x] done\n- [ ] open')).toContain('<input type="checkbox" disabled="" checked="" />')
    expect(renderMarkdown('~~gone~~')).toBe('<p><del>gone</del></p>')
    expect(renderMarkdown('see https://momo.dev')).toBe('<p>see <a rel="noopener noreferrer" href="https://momo.dev">https://momo.dev</a></p>')
  })

  it('never lets raw HTML or a script link through', () => {
    expect(renderMarkdown('<script>alert(1)</script>')).not.toContain('<script>')
    expect(renderMarkdown('<img src=x onerror=alert(1)>')).not.toContain('<img')
    expect(renderMarkdown('[click](javascript:alert(1))')).toBe('<p><a rel="noopener noreferrer" href="">click</a></p>')
  })
})

describe('fields in markdown', () => {
  it('fills the fields it knows and keeps the others visible', () => {
    expect(fillMarkdown('I, {{ patient.name }}, born {{patient.birth}}, agree. {{unknown}} {{empty}}', { 'patient.name': 'Anna *Sargsyan*', 'patient.birth': 1990, 'empty': null }))
      .toBe('I, Anna \\*Sargsyan\\*, born 1990, agree. {{unknown}} {{empty}}')
  })

  it('escapes a value so it reads as text, on one line', () => {
    expect(escapeMarkdown('# [x](y) <b>\nnext')).toBe('\\# \\[x\\]\\(y\\) \\<b\\> next')
    expect(renderMarkdown(fillMarkdown('{{name}}', { name: '<script>' }))).toBe('<p>&lt;script&gt;</p>')
  })

  it('leaves the fields of code and escaped fields as they are, and lists the same fields it fills', () => {
    const text = '{{a}} `{{b}}` \\{{c}} \\\\{{d}}\n\n```\n{{e}}\n```\n\n    {{f}}\n\n{{g}}'
    expect(fillMarkdown(text, { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7 })).toBe('1 `{{b}}` \\{{c}} \\\\4\n\n```\n{{e}}\n```\n\n    {{f}}\n\n7')
    expect(markdownFields(text)).toEqual(['a', 'd', 'g'])
    expect(markdownFields('plain')).toEqual([])
  })

  it.each(shared)('fills like the momo-markdown package on the server: $name', ({ text, values, filled, fields }) => {
    expect(fillMarkdown(text, values as Record<string, MarkdownValue>)).toBe(filled)
    expect(markdownFields(text)).toEqual(fields)
  })

  it('lists every field once, in the order it first appears', () => {
    expect(markdownFields('{{b}} {{ a }} {{b}}')).toEqual(['b', 'a'])
  })
})
