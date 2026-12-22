# Changelog

## Unreleased

### Fixed

- `fillMarkdown` and `values` take booleans: `true` is `1` and `false` is `0`, as in the package `momo-markdown` on the server.
- `escapeMarkdown` turns every kind of line break into a space, a lone CR and U+2028 included, and a field may be named in any alphabet.

## 0.2.0

### Changed

- The Nuxt module needs `@momo-framework/nuxt` 0.12 and shares its base with the other packages of the kit. `@nuxt/kit` is no longer installed with the package, so an app on plain Vue gets no Nuxt.
- Works with `@momo-framework/ui` 0.21 and 0.22.
- `fillMarkdown` and `markdownFields` skip the fields in code and `\{{escaped}}` ones, so a letter can show a field as an example. Both read a text the same way.
- `MMarkdown` puts off a text that takes over 8 ms to render: 100 KB take 300 ms and used to hold up every key. The first render and the server stay synchronous.
- Tab leaves the editor when the item of a list cannot move further, and after Escape. A screen reader hears how.
- The package no longer holds source maps, so the archive is 30 KB instead of 39 KB. The sources are in the repository under the tag of the release.

### Fixed

- `styles: false` of the Nuxt module leaves out the CSS of the package, and `styles: true` keeps it with `unstyled: true` of the kit. The option used to do nothing.
- "Numbered list" takes the numbers off a list instead of adding `1. 1.`, and gives the selection back.
- A selection that ends with a line break no longer changes the line after it.
- "Code" picks a fence longer than the backticks in the chosen text.
- Enter that confirms a word of an input method no longer continues a list.

## 0.1.0

- `MMarkdown` shows CommonMark and GFM through micromark: tables, task lists, strikethrough, bare links; raw HTML escaped, unsafe links dropped, `rel="noopener noreferrer"` on links.
- `MMarkdownEditor`: tabs "Write" and "Preview", a toolbar of 12 tools, Ctrl+B, Ctrl+I, Ctrl+E, Ctrl+K, lists that continue on Enter and move with Tab, the menu "Insert field".
- `renderMarkdown`, `fillMarkdown`, `escapeMarkdown`, `markdownFields` for use without Vue.
- Nuxt module `@momo-framework/markdown/nuxt`, skill `momo-markdown` in `dist/skills`.
