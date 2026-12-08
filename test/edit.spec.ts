import { describe, expect, it } from 'vitest'
import { block, continueList, field, indent, insert, link, prefix, table, wrap } from '../src/edit.ts'

const at = (text: string, start: number, end = start) => ({ text, start, end })

describe('editing markdown', () => {
  it('wraps the chosen text in a mark and takes the mark off again', () => {
    expect(wrap(at('say hi', 4, 6), 'bold')).toEqual(at('say **hi**', 6, 8))
    expect(wrap(at('say **hi**', 6, 8), 'bold')).toEqual(at('say hi', 4, 6))
    expect(wrap(at('', 0), 'code')).toEqual(at('``', 1))
    expect(wrap(at('a', 0, 1), 'strike').text).toBe('~~a~~')
    expect(wrap(at('a', 0, 1), 'italic').text).toBe('_a_')
  })

  it('starts every chosen line as a block and takes it back', () => {
    expect(prefix(at('one\ntwo', 0, 7), 'bullet')).toEqual(at('- one\n- two', 2, 11))
    expect(prefix(at('- one\n- two', 2, 11), 'bullet')).toEqual(at('one\ntwo', 0, 7))
    expect(prefix(at('a\nb', 0, 3), 'number').text).toBe('1. a\n2. b')
    expect(prefix(at('x\nTitle', 3), 'heading')).toEqual(at('x\n## Title', 6))
    expect(prefix(at('a', 0), 'task').text).toBe('- [ ] a')
    expect(prefix(at('a', 0), 'quote').text).toBe('> a')
    expect(prefix(at('', 0), 'quote')).toEqual(at('> ', 2))
    expect(prefix(at('a\nb', 0), 'quote')).toEqual(at('> a\nb', 2))
  })

  it('inserts a piece, a link, a block, a table and a field', () => {
    expect(insert(at('ab', 1), '-')).toEqual(at('a-b', 2))
    expect(link(at('go home', 3, 7))).toEqual(at('go [home](https://)', 10, 18))
    expect(link(at('', 0))).toEqual(at('[](https://)', 1))
    expect(block(at('', 0), '---')).toEqual(at('---\n', 4))
    expect(block(at('text', 4), '---').text).toBe('text\n\n---\n')
    expect(block(at('text\n', 5), '---').text).toBe('text\n\n---\n')
    expect(block(at('text\n\n', 6), '---').text).toBe('text\n\n---\n')
    expect(table(at('', 0), ['A', 'B']).text).toBe('| A | B |\n| --- | --- |\n|   |   |\n')
    expect(field(at('Hi ', 3), 'patient.name')).toEqual(at('Hi {{patient.name}}', 19))
  })

  it('continues a list on Enter and ends it on an empty item', () => {
    expect(continueList(at('- one', 5))).toEqual(at('- one\n- ', 8))
    expect(continueList(at('  * one', 7))?.text).toBe('  * one\n  * ')
    expect(continueList(at('- [x] done', 10))?.text).toBe('- [x] done\n- [ ] ')
    expect(continueList(at('9. nine', 7))?.text).toBe('9. nine\n10. ')
    expect(continueList(at('1) one', 6))?.text).toBe('1) one\n2) ')
    expect(continueList(at('a\n- ', 4))).toEqual(at('a\n', 2))
    expect(continueList(at('plain', 5))).toBeNull()
    expect(continueList(at('- one', 0, 5))).toBeNull()
  })

  it('moves lines in and out by two spaces', () => {
    expect(indent(at('- a\n- b', 2, 7), false)).toEqual(at('  - a\n  - b', 4, 11))
    expect(indent(at('  - a', 4), true)).toEqual(at('- a', 2))
    expect(indent(at('- a', 0), true)).toEqual(at('- a', 0))
    expect(indent(at(' x', 0, 0), true)).toEqual(at('x', 0))
  })
})
