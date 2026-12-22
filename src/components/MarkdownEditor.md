An editor of markdown text as GitHub and GitLab have it: a text field with a formatting toolbar and the tabs "Write" and "Preview".

- `v-model` is the markdown string. The toolbar adds a heading, bold, italic, strikethrough, lists, a task list, a quote, code, a link, a table and a divider at the cursor or around the chosen text.
- Keys: Ctrl+B, Ctrl+I, Ctrl+E and Ctrl+K (⌘ on a Mac); Enter continues a list and ends it on an empty item; Tab and Shift+Tab move list items in and out, and leave the editor when there is nothing to move. Escape, then Tab leaves it from any line.
- `fields` adds the menu "Insert field" that puts `{{key}}` at the cursor. `samples` fills those fields in the preview.
- Inside `MField` it takes the label, the hint and the error; `invalid`, `disabled`, `readonly` and `required` work as on `MTextarea`. Read only and disabled hide the toolbar.

```vue
<MField :label="t('agreement.text')" :error="errors.text">
  <MMarkdownEditor v-model="form.text" :fields="fields" :samples="samples" />
</MField>
```
