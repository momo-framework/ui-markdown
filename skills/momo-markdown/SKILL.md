---
name: momo-markdown
description: Markdown of Momo UI, package @momo-framework/markdown (MMarkdown, MMarkdownEditor, renderMarkdown, fillMarkdown). Use when a screen shows or edits a formatted text, such as an agreement, a note, a template with fields or a help page, in a project where @momo-framework/markdown is installed, instead of a WYSIWYG editor, v-html of your own or another markdown library.
---

# @momo-framework/markdown

A markdown text shown safely and edited with a toolbar. Parsing is micromark: CommonMark and GFM to the letter of their specifications, raw HTML off.

## Rules

1. **Store markdown, not HTML.** The text stays readable in the database, in a diff and in an export; HTML is built when the text is shown.
2. **Never render markdown with `v-html` of your own.** `MMarkdown` and `renderMarkdown` escape raw HTML and drop unsafe links; a hand-made render opens the page to scripts.
3. **Fields are `{{key}}`.** Fill them with `values` or `fillMarkdown`: values are escaped, so a name never turns into a link or a heading.
4. **One editor everywhere.** A formatted text is edited with `MMarkdownEditor`, so the keys and the toolbar are the same on every screen.

## Setup

```ts
import MomoMarkdown from '@momo-framework/markdown'
import '@momo-framework/markdown/styles.css'

app.use(MomoMarkdown)
```

In Nuxt add `@momo-framework/markdown/nuxt` to `modules` next to `@momo-framework/nuxt`.

## Components

{{components}}

## Functions

{{functions}}
