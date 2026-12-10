# KernelStudios.cc — запуск и размещение

Студия размещается на отдельном поддомене; `sonicwave.fun` и его существующий
сайт не изменяются. Интерфейс — React/Vite (на основе сохранённых страниц
Vinext), Pages обслуживает только HTML/CSS/JS. API — Cloudflare Worker,
данные — D1 `kernelstudios`. Локальная база и удалённая база независимы.
До настройки DNS интерфейс дополнительно опубликован на
`https://kernelstudios-studio.kernelstudioscc.workers.dev/` как временный
HTTPS-адрес без имени GitHub-аккаунта. Это **не** GitHub Pages.
При отсутствии сессии `/` показывает вход по ключу; с действующей сессией
открывается кабинет. `/auth/` всегда показывает форму входа, чтобы сменить
ключ. Оба администратора после входа попадают в «Админку» с обзором заявок,
счетов и баланса.

`/aeza/` — альтернативная чёрная компоновка входа и кабинета. После входа в неё
допускается только администратор `btcreseller`; остальным пользователям кабинет
по этому адресу показывает 404. Пароль в адресе страницы не используется.
В этой теме «Мои домены» отсутствуют, баннер не закрывается. Реферальный
раздел показывает состояние «не подключено» без выдуманных начислений:
программы и платёжной интеграции для пополнения пока нет.
`/legal/privacy/`, `/legal/rules/`, `/legal/offer/` — публичные **черновики**,
пока не заполнены реквизиты и условия и они не утверждены владельцем.
При создании новой заявки клиент указывает e-mail и IP для ручной проверки
выдачи; автоматическая выдача или привязка пока не подключена. Пароли
хостинга нельзя передавать через существующий чат: он сохраняет сообщения
как обычный текст в D1 и не предназначен для секретов.

## Локально в Windows PowerShell

Установите Node.js 22.13+ (рекомендуется Node 24), Git и выполните:

```powershell
git clone https://github.com/alwkn240-ops/kernelstudios-studio.git
Set-Location kernelstudios-studio
npm ci --include=dev --include=optional
# Создайте локальные .dev.vars (они исключены из Git):
# ADMIN_BTC_DIGEST=<SHA-256 существующего административного ключа>
# ADMIN_SECOND_DIGEST=<SHA-256 второго ключа>
npx wrangler d1 migrations list DB --local --config wrangler.studio.jsonc --persist-to .wrangler/studio
npx wrangler d1 migrations apply DB --local --config wrangler.studio.jsonc --persist-to .wrangler/studio
# Окно 1: локальный Worker API, адрес http://localhost:8787
npm run dev:api -- --port 8787
# Окно 2: интерфейс
$env:VITE_STUDIO_API_URL = 'http://localhost:8787'
npm run dev:static
```

Откройте `http://localhost:5174/`. Для проверки статической сборки:

```powershell
$env:VITE_STUDIO_API_URL = 'https://kernelstudios-api.kernelstudioscc.workers.dev'
npm run build:static
# Готовые файлы в site-dist; /auth/index.html и 404.html подготовлены.
npx wrangler deploy --config wrangler.studio-preview.jsonc
```

Для перехода под другим ключом откройте `/auth` — кнопки выхода нет.
Ключи клиентов выдаются однократно при регистрации, храните их безопасно.

## GitHub Pages

Репозиторий: https://github.com/alwkn240-ops/kernelstudios-studio.
В **Settings → Pages** выберите **GitHub Actions**, Custom domain —
`studio.sonicwave.fun`, затем после выдачи сертификата **Enforce HTTPS**.
В **Settings → Secrets and variables → Actions → Variables** указана
`STUDIO_API_URL=https://kernelstudios-api.kernelstudioscc.workers.dev`.
Push в `main` запускает `.github/workflows/pages.yml`: установка по lockfile,
сборка, загрузка артефакта и `deploy-pages`. Корневой `CNAME` в артефакте —
`studio.sonicwave.fun`; при публикации через Actions GitHub использует
домен из настроек Pages (CNAME в артефакте не является заменой настройки).
`/auth` отдаётся как каталог `auth/index.html` с обычным перенаправлением
GitHub Pages на `/auth/`; 404.html резервирует fallback для будущих маршрутов.

## Cloudflare

API: https://kernelstudios-api.kernelstudioscc.workers.dev/api/studio.
В Cloudflare Worker `kernelstudios-api` привязана D1 `kernelstudios` как `DB`.
Два секрета Worker `ADMIN_BTC_DIGEST` и `ADMIN_SECOND_DIGEST` содержат
SHA-256 существующих ключей; в репозитории и клиенте этих значений нет.
Секреты для ручного запуска `.github/workflows/api.yml`:
`CLOUDFLARE_API_TOKEN` (ограниченный account/token с правами Workers Scripts
Edit и D1 Edit), `CLOUDFLARE_ACCOUNT_ID`. Не подставляйте OAuth-токен Wrangler
в репозиторий. Перед удалёнными миграциями проверяйте состояние базы,
снимайте резервную копию D1; Wrangler отмечает выполненные миграции:

```powershell
npx wrangler login
npx wrangler d1 migrations list DB --remote --config wrangler.studio.jsonc
npx wrangler d1 migrations apply DB --remote --config wrangler.studio.jsonc
npx wrangler deploy --config wrangler.studio.jsonc
```

Если используете старую D1 без таблицы `d1_migrations`, сначала сопоставьте
фактическую схему с четырьмя SQL-файлами. Не запускайте `apply` на занятой
базе без проверки: старые миграции могли применяться вручную. В текущем
Cloudflare-аккаунте старых D1 не обнаружено; новая база была пустой и все
четыре миграции выполнены один раз.

## DNS Jino

На момент проверки `@` уже содержит четыре A-записи GitHub Pages,
`www` — CNAME `alwkn240-ops.github.io`; NS — `ns1.jino.ru` …
`ns4.jino.ru`. Для студии добавьте **только** новую запись:

| Тип | Имя/хост | Значение | TTL | Назначение |
| --- | --- | --- | --- | --- |
| CNAME | studio | alwkn240-ops.github.io. | 10800 (или значение по умолчанию Jino) | Поддомен GitHub Pages |

**Не меняйте** записи `@`, `www`, почты и других сервисов. Для Worker
на `workers.dev` запись `api` не нужна. Для подтверждения владения доменом
GitHub может запросить TXT: точное значение выдаётся в **профиле GitHub →
Settings → Pages → Add a domain → studio.sonicwave.fun**. Только после
появления этого значения добавляйте TXT в Jino под именем
`_github-pages-challenge-alwkn240-ops.studio`; произвольное значение
недопустимо. Оставьте TXT после подтверждения. Поскольку у нас нет доступа
к Jino, новая запись должна быть введена владельцем домена.

Проверка в PowerShell:

```powershell
Resolve-DnsName studio.sonicwave.fun -Type CNAME
curl.exe -I https://studio.sonicwave.fun/
curl.exe -I https://studio.sonicwave.fun/auth
curl.exe -I https://sonicwave.fun/
```

DNS может обновляться до 24 часов; после распространения записи GitHub
выпустит сертификат, затем включите **Enforce HTTPS**. До этого страница
на поддомене может не открываться по HTTPS. В панели Jino используйте
раздел «Домены → sonicwave.fun → DNS-записи», создайте CNAME `studio`
с указанным значением (без `https://` и пути).

## Безопасность

API проверяет точный Origin, возвращает CORS только для студии и локальной
разработки и использует `credentials: include`. Сессионный ключ в HttpOnly
cookie (`Secure; SameSite=None; Partitioned` на HTTPS) сохраняется 30 дней.
При блокировке cookies третьих сторон поведение зависит от браузера;
для полностью same-site cookie нужен отдельный API-поддомен на зоне
Cloudflare, что потребует отдельного согласования DNS/маршрутизации.
Права на заказы проверяются по владельцу на сервере, начисления разрешены
только ключу btcreseller; UUID начисления — уникальный ключ D1 и защищает
от повторного зачисления. Оба менеджера могут проверить баланс и историю
любого пользователя и списать указанную сумму, но не больше доступного
остатка. Списание записывается отрицательной операцией в ту же таблицу
`credits`; существующие строки и схема D1 не меняются. Повтор с тем же
`requestId` не списывает средства дважды, а конфликтующие данные отклоняются.
Клиент видит только собственный баланс; второй менеджер не может начислять.
