# True Mile website

Публичный сайт приложения True Mile: возможности, калькулятор экономики смены и тестовый Android APK.

- Адрес: https://truemile.ru/
- Репозиторий: https://github.com/intent-garden/true-mile-site
- Статика в `public/`, без сборщика, внешних шрифтов, аналитики и зависимостей для посетителя.
- Калькулятор выполняется в браузере; пользовательские значения не отправляются на сервер.

## Локальный запуск

Нужны Node.js 22+ для проверок и Python 3 для локального сервера. Установка npm-пакетов не требуется.

```sh
npm test
npm run preview
```

Открыть http://127.0.0.1:4173/.

## Публикация

Изменения в `main` запускают `.github/workflows/pages.yml`: тесты калькулятора, упаковка `public/`, публикация через GitHub Pages. В Settings → Pages выбран источник **GitHub Actions** и домен `truemile.ru`.

У DNS-провайдера для зоны `truemile.ru`:

```text
Тип  Имя  Значение
A    @    185.199.108.153
A    @    185.199.109.153
A    @    185.199.110.153
A    @    185.199.111.153
```

`@` обозначает корень домена `truemile.ru`. Для `www.truemile.ru` можно дополнительно создать CNAME `www` → `intent-garden.github.io` (без имени репозитория и без `https://`). После распространения DNS и выпуска сертификата включить Enforce HTTPS в Pages, если GitHub ещё не включил его автоматически. `public/CNAME` дублирует ожидаемый домен для удобства: при публикации через Actions действуют настройки Pages в API/GitHub.

Адреса A-записей: [официальная документация GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-an-apex-domain).

## Обновление APK

В `public/downloads/` лежит актуальный тестовый APK **0.1.1**; 0.1.0 сохранён для сравнения. Обе сборки подписаны одним отладочным сертификатом, у 0.1.1 повышен `versionCode`. Это ранние версии для ознакомления, не релиз Google Play. Ключ Android не включён в этот репозиторий. [Полевой протокол 0.1.1](docs/field-test-0.1.1.md) ещё ожидает выполнения на телефоне.

При обновлении APK добавь файл новой версии, обнови ссылку и размер в `public/index.html`, затем пересчитай `public/downloads/SHA256SUMS`:

```sh
cd public/downloads
shasum -a 256 *.apk > SHA256SUMS
```

Исходники Android-приложения хранятся в отдельном закрытом репозитории. Макет телефона на странице — иллюстрация с примерными числами; сайт не выдаёт его за скриншот или реальные пользовательские результаты.
