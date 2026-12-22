import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { ref } from 'vue'
import { MarkdownEditor } from '../src/index.ts'
import { docs, kit, note } from './kit.ts'
import { agreement, fields, samples } from './samples.ts'

const meta: Meta<typeof MarkdownEditor> = {
  title: 'Markdown/MarkdownEditor',
  component: MarkdownEditor,
  args: { rows: 12 },
  parameters: docs(`
An editor of markdown as GitHub and GitLab have it: a field, a formatting toolbar and the tabs "Write" and "Preview".

- Ctrl+B, Ctrl+I, Ctrl+E, Ctrl+K; Enter continues a list, Tab and Shift+Tab move its items.
- \`fields\` adds "Insert field", \`samples\` fills the fields in the preview.
`),
  render: args => ({
    components: kit,
    setup: () => ({ args, text: ref(agreement), fields, samples }),
    template: `
      <Field label="Text of the agreement" hint="Fields in double braces are filled when the agreement is printed.">
        <MarkdownEditor v-bind="args" v-model="text" :fields="fields" :samples="samples" />
      </Field>`,
  }),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Empty: Story = {
  parameters: note('An empty editor without fields.'),
  render: () => ({
    components: kit,
    setup: () => ({ text: ref('') }),
    template: `<Field label="Note"><MarkdownEditor v-model="text" :rows="6" /></Field>`,
  }),
}

export const ReadOnly: Story = {
  args: { readonly: true },
  parameters: note('Read only: no toolbar, the text can be selected and copied.'),
}

export const Editing: Story = {
  parameters: note('Bold on a selection, a numbered list on and off, Tab inside the list, then the preview and back: the field keeps the text and the selection.'),
  render: () => ({
    components: kit,
    setup: () => ({ text: ref('Rinse twice\nCall us\nCome back') }),
    template: `<Field label="Advice"><MarkdownEditor v-model="text" :rows="6" /></Field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const area = () => canvas.getByRole<HTMLTextAreaElement>('textbox', { name: 'Advice' })
    const select = (start: number, end: number) => {
      area().focus()
      area().setSelectionRange(start, end)
    }

    select(6, 11)
    await userEvent.click(canvas.getByRole('button', { name: 'Bold' }))
    await expect(area()).toHaveValue('Rinse **twice**\nCall us\nCome back')
    await waitFor(() => expect(area()).toHaveFocus())
    await expect(area().value.slice(area().selectionStart, area().selectionEnd)).toBe('twice')

    const numbered = '1. Rinse **twice**\n2. Call us\n3. Come back'
    select(0, area().value.length)
    await userEvent.click(canvas.getByRole('button', { name: 'Numbered list' }))
    await expect(area()).toHaveValue(numbered)
    await userEvent.click(canvas.getByRole('button', { name: 'Numbered list' }))
    await expect(area()).toHaveValue('Rinse **twice**\nCall us\nCome back')
    await userEvent.click(canvas.getByRole('button', { name: 'Numbered list' }))
    await expect(area()).toHaveValue(numbered)

    select(area().value.length, area().value.length)
    await userEvent.keyboard('{Tab}')
    await expect(area().value).toMatch(/\n +\S+ Come back$/)
    await expect(area()).toHaveFocus()
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    await expect(area().value).toMatch(/\n\d\. Come back$/)
    const written = area().value

    await userEvent.click(canvas.getByRole('tab', { name: 'Preview' }))
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expect(canvas.getByText('twice').tagName).toBe('STRONG')
    await userEvent.click(canvas.getByRole('tab', { name: 'Write' }))
    await expect(area()).toHaveValue(written)
    select(3, 8)
    await userEvent.keyboard('{Control>}i{/Control}')
    await expect(area().value).toMatch(/^1\. _Rinse_/)
    await waitFor(() => expect(area()).toHaveFocus())
  },
}
