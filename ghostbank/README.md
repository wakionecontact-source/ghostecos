# GhostPay — новый фронтенд

Новая frontend-реализация GhostPay с нуля. Старый UI лежит в `legacy/server/bank/`,
старая экономика — в `legacy/server/social/social_router.py`. Здесь сделан самостоятельный
SPA без сборщика и без внешних зависимостей: чистый HTML + CSS + ES-модули.

## Запуск

```powershell
cd "C:\Users\ilush\Documents\Default Project\github-latest-ghostecos\ghostbank\frontend"
node serve.js 8123
```

Откройте `http://127.0.0.1:8123/`. Порт можно любой. `npm start` — то же самое на 8123.

> Статические файлы можно отдать любым nginx/Apache. Важно, чтобы `js/*.js` отдавались
> с `Content-Type: text/javascript`, иначе ES-модули не загрузятся.

## Что уже работает

| Раздел | Возможности |
|---|---|
| Кошелёк | 3 валюты (Gost / Soul / Prem), курс Soul, состояние сезона, ежедневный бонус, последние операции |
| История | Фильтр по валюте, поиск по операции, контрагенты и комментарии |
| Переводы | Перевод Soul, предпросмотр комиссии 3%, подтверждение, обновление баланса |
| NFT-маркет | Витрина лотов, сортировка, покупка, выставление/снятие, передача, минт |
| Инвойсы | Создание (100 Gost), поиск по коду, оплата (5%), продление (90 Gost), отмена |
| Юзернеймы | Создание (100 Soul, лимит 3), основной, выставление на продажу |

Адаптивная вёрстка: боковое меню на десктопе, нижняя навигация на мобильных.

Визуал пересобран по палитре живого **GhostSocial v2** (источник —
`backend/site/ui/ge-profile/ge-profile.css` и `ghostsound/static/assets/app.css`):
`#111113` фон, `#1b1b1f`/`#242429` поверхности, акцент `#b39af4`. Па поверхности —
без границ и без градиентов; единственные градиенты — фоновая аврора. Подписи
сведены к минимуму.

## Режимы данных

По умолчанию включён **демо-режим**: `js/mock-store.js` реализует тот же контракт, что
`/api/soc`, хранит состояние в `localStorage` (ключ `ghostbank:demo:v1`) и позволяет
проверить весь UX без сервера. Кнопка «Сбросить демо» в сайдбаре возвращает исходные данные.

Переключение на реальный бэкенд:

- добавьте `?api=real` в URL, **или**
- выполните `localStorage.setItem('gb:mode', 'real')`.

Тогда все запросы идут на `/api/soc/...` с заголовком `Authorization: Bearer <gs_token>`
из `localStorage`. Контракт старого бэкенда сохранён один в один — новый бэкенд можно
писать по этим же эндпоинтам.

## Структура

```
ghostbank/
├── README.md
└── frontend/
    ├── index.html          # оболочка приложения
    ├── styles.css          # дизайн-система (тёмное стекло)
    ├── serve.js            # локальный статический сервер без зависимостей
    ├── package.json
    └── js/
        ├── app.js           # роутер, шапка, навигация
        ├── api.js           # единый слой запросов: демо / реальный API
        ├── mock-store.js    # демо-реализация /api/soc
        ├── constants.js     # валюты, комиссии, лимиты
        ├── utils.js         # иконки, форматирование, тосты, модалки
        └── views/           # экраны: wallet, history, transfer, nft, invoices, usernames
```

## Контракт API (совпадает со старым бэкендом)

```
GET  /me                       GET  /wallet                 GET  /wallet/tx
GET  /economy/state            GET  /soul/tx                POST /wallet/claim_daily
POST /soul/transfer            {to_username, amount, note}
GET  /nft/catalog              GET  /nft/my                 GET  /nft/listings
POST /nft/mint                 {name, slug, glyph, supply}
POST /nft/list                 {nft_id, price_soul}         POST /nft/unlist/{id}
POST /nft/buy/{id}             POST /nft/transfer           {nft_id, to_username}
GET  /invoice/my               GET  /invoice/info/{code}    POST /invoice/create
POST /invoice/pay              {code}                       POST /invoice/cancel {code}
POST /invoice/extend           {code}
GET  /username/my              POST /username/create        {username}
POST /username/set_primary     {username}                   POST /username/list {username, price_soul}
```

## Следующий этап — бэкенд

Перестраиваем экономику на основе `legacy/server/social/social_router.py`, сохраняя:

- `BEGIN IMMEDIATE` + WAL для всех денежных операций (защита от double-spend);
- комиссии: перевод 3%, маркет 10%, инвойс 5%, передача NFT 1 Soul;
- формулу курса Soul `100 × cap / system_balance`, минимум 100 Gost/Soul;
- созданные ранее лимиты и anti-spam (дневные капы начислений, rate-limit на write-эндпоинты);
- ту же форму ответов, что описана выше, чтобы фронтенд не менялся.
