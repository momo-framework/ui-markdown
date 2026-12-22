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
  <b>Markdown для Momo UI: безопасный показ CommonMark и GFM и редактор с панелью, полями и просмотром.</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · 🇷🇺 Русский · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

## Возможности

- `Markdown` показывает текст по CommonMark с таблицами, списками задач, зачёркиванием и ссылками GFM, разбор делает micromark
- Сырой HTML показывается текстом, ссылки `javascript:` отбрасываются, каждая ссылка получает `rel="noopener noreferrer"`
- У `MarkdownEditor` вкладки «Текст» и «Просмотр», панель из 12 кнопок и клавиши Ctrl+B, Ctrl+I, Ctrl+E, Ctrl+K
- Enter продолжает список и заканчивает его на пустом пункте, Tab и Shift+Tab сдвигают пункты
- Поля `{{key}}`: меню «Вставить поле» ставит их в текст, `values` и `fillMarkdown` подставляют экранированный текст
- Тексты на английском, русском и армянском, стили из токенов кита, модуль Nuxt

## Зачем

Med хранит соглашения и шаблоны документов текстом. HTML в базе не читается в diff и пускает скрипты на страницу, а WYSIWYG-редактор на ProseMirror весит в разы больше. Markdown остаётся читаемым, а micromark следует CommonMark и GFM и не пропускает сырой HTML.

## Установка

```bash
pnpm add @momo-framework/markdown
```

Пакету нужны `@momo-framework/ui` и Vue 3.5. В Nuxt модуль ставится рядом с `@momo-framework/nuxt`:

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/markdown/nuxt'],
})
```

Без Nuxt:

```ts
import MomoMarkdown from '@momo-framework/markdown'
import '@momo-framework/markdown/styles.css'

app.use(MomoMarkdown)
```

## Использование

```vue
<MField label="Text of the agreement">
  <MMarkdownEditor v-model="text" :fields="[{ key: 'patient.name', label: 'Patient' }]" />
</MField>

<MMarkdown :value="text" :values="{ 'patient.name': patient.name }" />
```

- `renderMarkdown(text)` даёт тот же HTML без Vue, для письма или PDF.
- `fillMarkdown(text, values)` подставляет поля, `escapeMarkdown(value)` экранирует одно значение, `markdownFields(text)` перечисляет поля текста.
- `unstyled` убирает классы кита, `pt` передаёт атрибуты частям.

Все варианты есть в [Storybook](https://momo-framework.github.io/ui-markdown/).

## Скилл для ИИ-агентов

Пакет несёт скилл `momo-markdown` в `dist/skills/momo-markdown`. Установщик кита копирует его в `.claude/skills` вместе со скиллом кита:

```bash
pnpm exec momo-ui-skills
```

Заметки к компонентам лежат в `src/components/*.md`, сборка добавляет API из кода. Правила в [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Разработка

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` запускает unit-тесты и каждую историю в Chromium с проверкой доступности и падает при покрытии ниже 100%.

## Статус

Версия 0.2.0, поддерживается. Работает с `@momo-framework/ui` 0.21 и 0.22, модулю Nuxt нужен `@momo-framework/nuxt` 0.12.

## Лицензия

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
