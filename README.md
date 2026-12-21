# irodger.github.io

## Страницы проектов

Проектные страницы собираются из Nunjucks в статический HTML. Для сборки нужен Node.js 22 или новее:

```sh
npm ci
npm run build:pages
npm run check:pages
```

- Тексты и особые секции проекта: `site-src/pages/<путь>/index.njk`. Править исходник, а не сгенерированный `index.html`.
- Общая рамка страницы: `site-src/layouts/project.njk`. Навигация, футер, вступление, обычный текст и блок ссылок: `site-src/components/`.
- Общие стили остаются в `project-story.css` и `projects/editorial.css`. Собственные стили и скрипты демо остаются у проектов.
- Добавляй в коммит и шаблоны, и изменившийся HTML. `check:pages` ничего не записывает и завершится с ошибкой, если HTML не соответствует шаблонам. GitHub Pages по-прежнему раздаёт готовые файлы, без Node.js в продакшене.

Главная страница, Canvas-комната и сами игры продолжают собираться и работать как раньше.

## Аналитика

Метрика: счётчик 115164170, разделение по домену и проекту. На GitHub Pages настроена только Метрика; адрес собственного приёмника задаётся в `analytics-config.mjs` после переноса на хост с серверной частью.

## XLSX-JSON parser
Simple xlsx to json parser. Also support i18next format. Relies on node-xlsx.
* [GitHub](https://github.com/irodger/xlsx-json-parser)
* [NPM](https://www.npmjs.com/package/xlsx-json-parser)
```js
{
  "lang": {
    "translations": {
      "key": "value",
      "another_key": "another value"
    }
  }
}
```

## Price Like Human's
#### JavaScript Kit for formatting price or numbers to human likes format. Actually for cryptocurrency with 7+ numbers after delimiter
* [GitHub](https://github.com/irodger/price-like-humans)
* [NPM](https://www.npmjs.com/package/price-like-humans)
### Example
```js
priceLikeHumans.formattedPrice(12345.6789) 
//> EU Locale "12,345.678,9"
//> RU Locale "12 345.678 9"
```
```js
priceLikeHumans.exponentFormatter(1e-7) 
//> "0.0000001"
```
```js
priceLikeHumans.excessZeroes(10e-8) 
//> 1e-7
```
```js
priceLikeHumans.exponentFormatter( priceLikeHumans.excessZeroes(10e-8) )
//> "0.0000001"
```
```js
priceLikeHumans.formattedPrice( 
  priceLikeHumans.exponentFormatter( 
    priceLikeHumans.excessZeroes(10e-8) 
  ) 
)
//> "0.000 000 1"
```

### Руклес на irodger.ru

Раздел /rukles/ оставлен на HandyHost как статический архив. Отдельная автоматическая выкладка выключена; обычный релиз домашней страницы его не перезаписывает. Интерфейс архива использует общий переключатель языка сайта.
