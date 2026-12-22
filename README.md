<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/mark/momo-mark-480.png" height="144px" alt="Momo">
  <h1>
    @momo-framework/markdown
  </h1>
</div>

<div align="center">

  <a href="https://github.com/momo-framework/ui-markdown/actions/workflows/ci.yml">
    <img src="https://github.com/momo-framework/ui-markdown/actions/workflows/ci.yml/badge.svg" alt="CI/CD"/>
  </a>
  <img src="https://img.shields.io/badge/Vue-3.5-42B883?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3.5"/>
  <img src="https://img.shields.io/badge/License-AGPL--3.0-lightgrey?style=flat-square" alt="License"/>

</div>

<div align="center">
  <b>Markdown of Momo UI: a safe CommonMark and GFM view and an editor with a toolbar, fields and preview.</b>
</div>

<div align="center">
  🇬🇧 English · <a href="README.ru.md">🇷🇺 Русский</a> · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

## Features

- `Markdown` shows a text by CommonMark with the tables, task lists, strikethrough and bare links of GFM, parsed by micromark
- Raw HTML is shown as text, `javascript:` links are dropped, every link gets `rel="noopener noreferrer"`
- `MarkdownEditor` has the tabs "Write" and "Preview", a toolbar of 12 tools and the keys Ctrl+B, Ctrl+I, Ctrl+E, Ctrl+K
- Enter continues a list and ends it on an empty item, Tab and Shift+Tab move its items
- Fields `{{key}}`: the menu "Insert field" puts them in, `values` and `fillMarkdown` fill them with escaped text
- Texts in English, Russian and Armenian, styles from the tokens of the kit, a Nuxt module

## Why

Med keeps agreements and templates of documents as text. HTML in the database cannot be read in a diff and lets scripts into the page; a WYSIWYG editor on ProseMirror weighs several times more. Markdown stays readable, and micromark follows CommonMark and GFM with raw HTML off.

## Install

```bash
pnpm add @momo-framework/markdown
```

The package needs `@momo-framework/ui` and Vue 3.5. In Nuxt add its module next to `@momo-framework/nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/markdown/nuxt'],
})
```

Without Nuxt:

```ts
import MomoMarkdown from '@momo-framework/markdown'
import '@momo-framework/markdown/styles.css'

app.use(MomoMarkdown)
```

## Use

```vue
<MField label="Text of the agreement">
  <MMarkdownEditor v-model="text" :fields="[{ key: 'patient.name', label: 'Patient' }]" />
</MField>

<MMarkdown :value="text" :values="{ 'patient.name': patient.name }" />
```

- `renderMarkdown(text)` gives the same HTML outside Vue, for an email or a PDF.
- `fillMarkdown(text, values)` fills the fields, `escapeMarkdown(value)` escapes one value, `markdownFields(text)` lists the fields of a text.
- `unstyled` drops the classes of the kit, `pt` passes attributes to the parts.

Every variant is in the [Storybook](https://momo-framework.github.io/ui-markdown/).

## Skill for AI agents

The package ships the skill `momo-markdown` in `dist/skills/momo-markdown`. The installer of the kit copies it into `.claude/skills` with the skill of the kit:

```bash
pnpm exec momo-ui-skills
```

The notes of the components are `src/components/*.md`, the build adds the API from the code. The rules are in [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Development

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` runs the unit tests and every story in Chromium with an accessibility check, and fails below 100% coverage.

## Status

Version 0.2.0, maintained. Works with `@momo-framework/ui` 0.21 and 0.22, the Nuxt module needs `@momo-framework/nuxt` 0.12.

## License

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
