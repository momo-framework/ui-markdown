import type { Meta, StoryObj } from '@storybook/vue3-vite'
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
