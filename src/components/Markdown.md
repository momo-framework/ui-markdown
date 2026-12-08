Shows a markdown text as HTML: CommonMark with the tables, task lists, strikethrough and bare links of GFM.

- Safe by design: raw HTML is shown as text, `javascript:` and other unsafe links are dropped, links get `rel="noopener noreferrer"`. A text from a patient or a colleague can be shown as is.
- `values` fills the fields `{{key}}` of the text. A value is escaped, so it reads as plain text on one line; a field without a value stays visible as `{{key}}`.
- The styles follow the tokens of the kit: headings, lists, quotes, code and tables look the same in every theme.

```vue
<MMarkdown :value="agreement.text" :values="{ 'patient.name': patient.name }" />
```
