import { CONFIG, createConfig } from '@momo-framework/ui'
import { mount } from '@vue/test-utils'
import { createApp, h, nextTick, reactive } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import MomoMarkdown, { Markdown, MarkdownEditor } from '../src/index.ts'
import { useMarkdownText } from '../src/messages.ts'

const editor = (props: Record<string, unknown> = {}) => mount(MarkdownEditor, { props: { 'modelValue': '', 'onUpdate:modelValue': (value: string) => editor.last?.setProps({ modelValue: value }), ...props }, attachTo: document.body })
editor.last = undefined as ReturnType<typeof mount> | undefined

function open(props: Record<string, unknown> = {}) {
  const wrapper = editor(props)
  editor.last = wrapper
  return wrapper
}

const area = (wrapper: ReturnType<typeof mount>) => wrapper.get('textarea').element as HTMLTextAreaElement

async function choose(wrapper: ReturnType<typeof mount>, start: number, end = start) {
  area(wrapper).setSelectionRange(start, end)
  await nextTick()
}

describe('the markdown view', () => {
  it('renders the text and fills its fields', () => {
    const wrapper = mount(Markdown, { props: { value: '**{{name}}** agrees', values: { name: 'Anna' } } })
    expect(wrapper.html()).toContain('<strong>Anna</strong> agrees')
    expect(wrapper.attributes('class')).toContain('m-markdown')
  })

  it('puts off a long text while it is typed and drops the answers it outran', async () => {
    vi.useFakeTimers()
    let clock = 0
    const now = vi.spyOn(performance, 'now').mockImplementation(() => (clock += 100))
    const wrapper = mount(Markdown, { props: { value: 'one' } })
    expect(wrapper.text()).toBe('one')
    await wrapper.setProps({ value: 'two' })
    vi.advanceTimersByTime(199)
    await wrapper.setProps({ value: 'three' })
    vi.advanceTimersByTime(199)
    await nextTick()
    expect(wrapper.text()).toBe('one')
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(wrapper.text()).toBe('three')
    await wrapper.setProps({ value: 'four' })
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
    now.mockRestore()
    vi.useRealTimers()
  })

  it('follows values changed in place', async () => {
    const values = reactive({ name: 'Anna' })
    const wrapper = mount(Markdown, { props: { value: '{{name}}', values } })
    values.name = 'Mariam'
    await nextTick()
    expect(wrapper.text()).toBe('Mariam')
  })

  it('renders without values', () => {
    expect(mount(Markdown, { props: { value: '{{name}}' } }).text()).toBe('{{name}}')
  })
})

describe('the markdown editor', () => {
  it('formats the chosen text from the toolbar and keeps the selection', async () => {
    const wrapper = open({ modelValue: 'say hi' })
    await choose(wrapper, 4, 6)
    await wrapper.get('button[aria-label="Bold"]').trigger('click')
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('say **hi**')
    expect([area(wrapper).selectionStart, area(wrapper).selectionEnd]).toEqual([6, 8])
    for (const name of ['Heading', 'Italic', 'Strikethrough', 'Bulleted list', 'Numbered list', 'Task list', 'Quote', 'Code', 'Link', 'Table', 'Divider']) {
      await wrapper.get(`button[aria-label="${name}"]`).trigger('click')
    }
    await nextTick()
    expect(wrapper.props('modelValue')).toContain('| Column 1 | Column 2 |')
    expect(wrapper.props('modelValue')).toContain('---')
  })

  it('answers the shortcuts of the marks and of the link', async () => {
    const wrapper = open({ modelValue: 'hi' })
    await choose(wrapper, 0, 2)
    await wrapper.get('textarea').trigger('keydown', { key: 'b', ctrlKey: true })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('**hi**')
    await wrapper.get('textarea').trigger('keydown', { key: 'I', metaKey: true })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('**_hi_**')
    await wrapper.get('textarea').trigger('keydown', { key: 'b', ctrlKey: true, altKey: true })
    await wrapper.get('textarea').trigger('keydown', { key: 'q', ctrlKey: true })
    expect(wrapper.props('modelValue')).toBe('**_hi_**')
  })

  it('continues and indents a list from the keyboard', async () => {
    const wrapper = open({ modelValue: '- one' })
    await choose(wrapper, 5)
    await wrapper.get('textarea').trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('- one\n- ')
    await wrapper.get('textarea').trigger('keydown', { key: 'Tab' })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('- one\n  - ')
    await wrapper.get('textarea').trigger('keydown', { key: 'Tab', shiftKey: true })
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('- one\n- ')
  })

  it('does nothing while an input method composes a word', async () => {
    const wrapper = open({ modelValue: '- one' })
    await choose(wrapper, 5)
    await wrapper.get('textarea').trigger('keydown', { key: 'Enter', isComposing: true })
    expect(wrapper.props('modelValue')).toBe('- one')
  })

  it('lets Tab leave a list that cannot move, and after Escape', async () => {
    const wrapper = open({ modelValue: '- one\n- two' })
    const press = async (key: string, shiftKey = false) => {
      const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })
      area(wrapper).dispatchEvent(event)
      await nextTick()
      await nextTick()
      return event.defaultPrevented
    }
    expect(area(wrapper).getAttribute('aria-description')).toContain('Escape')
    await choose(wrapper, 5)
    expect(await press('Tab')).toBe(false)
    await choose(wrapper, 11)
    expect(await press('Tab', true)).toBe(false)
    expect(await press('Tab')).toBe(true)
    expect(await press('Tab')).toBe(false)
    expect(wrapper.props('modelValue')).toBe('- one\n  - two')
    await press('Escape')
    await press('Shift')
    expect(await press('Tab', true)).toBe(false)
    expect(await press('Tab', true)).toBe(true)
    expect(wrapper.props('modelValue')).toBe('- one\n- two')
  })

  it('leaves plain Enter, Shift+Enter and Tab outside a list to the browser', async () => {
    const wrapper = open({ modelValue: 'text' })
    await choose(wrapper, 4)
    for (const event of [{ key: 'Enter' }, { key: 'Enter', shiftKey: true }, { key: 'Tab' }, { key: 'Tab', ctrlKey: true }, { key: 'x' }]) {
      await wrapper.get('textarea').trigger('keydown', event)
    }
    expect(wrapper.props('modelValue')).toBe('text')
  })

  it('inserts a field from the menu', async () => {
    const wrapper = open({ modelValue: 'Hi ', fields: [{ key: 'patient.name', label: 'Patient' }] })
    await choose(wrapper, 3)
    await wrapper.get('button[aria-label="Bold"]').trigger('mousedown')
    await wrapper.get('button[aria-haspopup]').trigger('mousedown')
    await wrapper.get('button[aria-haspopup]').trigger('click')
    await nextTick()
    const item = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(el => el.textContent?.includes('Patient'))!
    item.click()
    await nextTick()
    await nextTick()
    expect(wrapper.props('modelValue')).toBe('Hi {{patient.name}}')
  })

  it('previews the text with sample values and says when there is nothing', async () => {
    const wrapper = open({ modelValue: ' ', samples: { name: 'Anna' } })
    await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('Nothing to preview')
    await wrapper.setProps({ modelValue: 'Dear {{name}}' })
    expect(wrapper.find('.m-markdown').text()).toBe('Dear Anna')
  })

  it('hides the toolbar and ignores the keys while it is read only or disabled', async () => {
    const wrapper = open({ modelValue: 'hi', readonly: true })
    expect(wrapper.find('[role="toolbar"]').exists()).toBe(false)
    await wrapper.get('textarea').trigger('keydown', { key: 'b', ctrlKey: true })
    expect(wrapper.props('modelValue')).toBe('hi')
    await wrapper.setProps({ readonly: false, disabled: true })
    expect(wrapper.find('[role="toolbar"]').exists()).toBe(false)
  })
})

describe('the package', () => {
  it('installs both components with a prefix', () => {
    const own = createApp({ render: () => null }).use(MomoMarkdown, { prefix: 'Ui' })
    const plain = createApp({ render: () => null }).use(MomoMarkdown)
    expect(own.component('UiMarkdownEditor')).toBeDefined()
    expect(plain.component('MMarkdown')).toBeDefined()
  })

  it('speaks the language of the kit and falls back to English', () => {
    const said: string[] = []
    for (const locale of ['ru-RU', 'hy', 'de']) {
      const config = createConfig()
      config.i18n.locale.value = locale
      const app = createApp({
        setup() {
          said.push(useMarkdownText()('preview'))
          return () => h('i')
        },
      })
      app.provide(CONFIG, config)
      app.mount(document.createElement('div'))
      app.unmount()
    }
    expect(said).toEqual(['Просмотр', 'Դիտում', 'Preview'])
  })

  it('takes what is typed', async () => {
    const wrapper = open({ modelValue: '' })
    await wrapper.get('textarea').setValue('# Title')
    expect(wrapper.props('modelValue')).toBe('# Title')
  })
})
