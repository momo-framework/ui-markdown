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
  <b>Markdown Momo UI-ի համար՝ CommonMark-ի և GFM-ի անվտանգ ցուցադրում և խմբագիր՝ գործիքագոտով, դաշտերով և դիտումով։</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · <a href="README.ru.md">🇷🇺 Русский</a> · 🇦🇲 Հայերեն
</div>

---

## Հնարավորություններ

- `Markdown`-ը տեքստը ցույց է տալիս CommonMark-ով՝ GFM-ի աղյուսակներով, առաջադրանքների ցանկերով, ջնջված տեքստով և հղումներով, վերլուծում է micromark-ը
- Չմշակված HTML-ը ցուցադրվում է որպես տեքստ, `javascript:` հղումները հանվում են, յուրաքանչյուր հղում ստանում է `rel="noopener noreferrer"`
- `MarkdownEditor`-ն ունի «Տեքստ» և «Դիտում» ներդիրներ, 12 կոճակով գործիքագոտի և Ctrl+B, Ctrl+I, Ctrl+E, Ctrl+K ստեղները
- Enter-ը շարունակում է ցանկը և ավարտում այն դատարկ կետի վրա, Tab-ը և Shift+Tab-ը տեղաշարժում են կետերը
- `{{key}}` դաշտեր. «Տեղադրել դաշտ» ընտրացանկը դնում է դրանք, `values`-ը և `fillMarkdown`-ը լրացնում են էկրանավորված տեքստով
- Տեքստեր անգլերեն, ռուսերեն և հայերեն, ոճեր կիտի տոկեններից, Nuxt մոդուլ

## Ինչու

Med-ը համաձայնագրերն ու փաստաթղթերի ձևանմուշները պահում է տեքստով։ HTML-ը բազայում չի կարդացվում diff-ում և սկրիպտներ է թողնում էջ, իսկ ProseMirror-ի վրա WYSIWYG խմբագիրը մի քանի անգամ ավելի ծանր է։ Markdown-ը մնում է ընթեռնելի, իսկ micromark-ը հետևում է CommonMark-ին ու GFM-ին և չի թողնում չմշակված HTML։

## Տեղադրում

```bash
pnpm add @momo-framework/markdown
```

Փաթեթին պետք են `@momo-framework/ui` և Vue 3.5։ Nuxt-ում մոդուլը դրվում է `@momo-framework/nuxt`-ի կողքին.

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/markdown/nuxt'],
})
```

Առանց Nuxt-ի.

```ts
import MomoMarkdown from '@momo-framework/markdown'
import '@momo-framework/markdown/styles.css'

app.use(MomoMarkdown)
```

## Օգտագործում

```vue
<MField label="Text of the agreement">
  <MMarkdownEditor v-model="text" :fields="[{ key: 'patient.name', label: 'Patient' }]" />
</MField>

<MMarkdown :value="text" :values="{ 'patient.name': patient.name }" />
```

- `renderMarkdown(text)`-ը տալիս է նույն HTML-ը առանց Vue-ի՝ նամակի կամ PDF-ի համար։
- `fillMarkdown(text, values)`-ը լրացնում է դաշտերը, `escapeMarkdown(value)`-ը էկրանավորում է մեկ արժեք, `markdownFields(text)`-ը թվարկում է տեքստի դաշտերը։
- `unstyled`-ը հանում է կիտի դասերը, `pt`-ն ատրիբուտներ է փոխանցում մասերին։

Բոլոր տարբերակները [Storybook](https://momo-framework.github.io/ui-markdown/)-ում են։

## Սքիլ ԱԲ գործակալների համար

Փաթեթը բերում է `momo-markdown` սքիլը `dist/skills/momo-markdown`-ում։ Կիտի տեղադրիչը այն պատճենում է `.claude/skills` կիտի սքիլի հետ.

```bash
pnpm exec momo-ui-skills
```

Բաղադրիչների նշումները `src/components/*.md`-ում են, կառուցումը ավելացնում է API-ն կոդից։ Կանոնները [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md)-ում են։

## Մշակում

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test`-ը գործարկում է unit թեստերը և յուրաքանչյուր պատմություն Chromium-ում՝ մատչելիության ստուգումով, և ձախողվում է 100%-ից ցածր ծածկույթի դեպքում։

## Կարգավիճակ

Տարբերակ 0.2.0, սպասարկվում է։ Աշխատում է `@momo-framework/ui` 0.21-ի և 0.22-ի հետ, Nuxt մոդուլին պետք է `@momo-framework/nuxt` 0.12։

## Լիցենզիա

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
