# Changelog

## 0.1.0

- `MMarkdown` shows CommonMark and GFM through micromark: tables, task lists, strikethrough, bare links; raw HTML escaped, unsafe links dropped, `rel="noopener noreferrer"` on links.
- `MMarkdownEditor`: tabs "Write" and "Preview", a toolbar of 12 tools, Ctrl+B, Ctrl+I, Ctrl+E, Ctrl+K, lists that continue on Enter and move with Tab, the menu "Insert field".
- `renderMarkdown`, `fillMarkdown`, `escapeMarkdown`, `markdownFields` for use without Vue.
- Nuxt module `@momo-framework/markdown/nuxt`, skill `momo-markdown` in `dist/skills`.
