import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Markdown } from '../src/index.ts'
import { docs, kit, note } from './kit.ts'
import { agreement, samples } from './samples.ts'

const meta: Meta<typeof Markdown> = {
  title: 'Markdown/Markdown',
  component: Markdown,
  args: { value: agreement, values: samples },
  parameters: docs(`
A markdown text shown as HTML in the styles of the kit: CommonMark and the tables, task lists, strikethrough and links of GFM.

- Raw HTML is shown as text and unsafe links are dropped, so any text can be shown as is.
- \`values\` fills the fields \`{{key}}\`; a value is escaped and reads as plain text.
`),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Template: Story = {
  args: { values: undefined },
  parameters: note('Without values the fields stay visible, as a template.'),
}

export const Safe: Story = {
  parameters: note('Raw HTML and a `javascript:` link from a text that came from outside.'),
  render: () => ({
    components: kit,
    template: `<Markdown value="Hello <script>alert(1)</script> and [a link](javascript:alert(1))" />`,
  }),
}
