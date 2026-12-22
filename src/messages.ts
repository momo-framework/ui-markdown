import { useConfig } from '@momo-framework/ui'

const MESSAGES = {
  en: { write: 'Write', preview: 'Preview', toolbar: 'Formatting', heading: 'Heading', bold: 'Bold', italic: 'Italic', strike: 'Strikethrough', bullet: 'Bulleted list', number: 'Numbered list', task: 'Task list', quote: 'Quote', code: 'Code', link: 'Link', table: 'Table', rule: 'Divider', field: 'Insert field', column: 'Column', empty: 'Nothing to preview', leave: 'Tab moves a list item. Press Escape, then Tab, to leave the editor.' },
  ru: { write: 'Текст', preview: 'Просмотр', toolbar: 'Форматирование', heading: 'Заголовок', bold: 'Жирный', italic: 'Курсив', strike: 'Зачёркнутый', bullet: 'Список', number: 'Нумерованный список', task: 'Список задач', quote: 'Цитата', code: 'Код', link: 'Ссылка', table: 'Таблица', rule: 'Разделитель', field: 'Вставить поле', column: 'Столбец', empty: 'Нечего показать', leave: 'Tab сдвигает пункт списка. Чтобы выйти из редактора, нажмите Escape, затем Tab.' },
  hy: { write: 'Տեքստ', preview: 'Դիտում', toolbar: 'Ձևավորում', heading: 'Վերնագիր', bold: 'Թավ', italic: 'Շեղ', strike: 'Ջնջված', bullet: 'Ցանկ', number: 'Համարակալված ցանկ', task: 'Առաջադրանքների ցանկ', quote: 'Մեջբերում', code: 'Կոդ', link: 'Հղում', table: 'Աղյուսակ', rule: 'Բաժանարար', field: 'Տեղադրել դաշտ', column: 'Սյունակ', empty: 'Ցուցադրելու բան չկա', leave: 'Tab-ը տեղաշարժում է ցանկի կետը։ Խմբագրիչից դուրս գալու համար սեղմեք Escape, ապա Tab։' },
}

export type MarkdownMessage = keyof typeof MESSAGES.en

export function useMarkdownText(): (key: MarkdownMessage) => string {
  const config = useConfig()
  return (key) => {
    const language = config.i18n.locale.value.toLowerCase().split('-')[0] as string
    return (Object.hasOwn(MESSAGES, language) ? MESSAGES[language as keyof typeof MESSAGES] : MESSAGES.en)[key]
  }
}
