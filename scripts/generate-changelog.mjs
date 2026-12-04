import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const releases = JSON.parse(readFileSync(root + "releases.json", "utf8"));
const metrika = readFileSync(root + "partials/metrika.html", "utf8").trim();
assert(releases.length >= 3);
assert.equal(new Set(releases.map((r) => r.version)).size, releases.length);
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const id = (r) => `v${r.version.replaceAll(".", "-")}`;
const date = (r) => new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(r.date + "T00:00:00Z"));
for (const r of releases) {
  assert.match(r.version, /^\d+\.\d+\.\d+$/);
  assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/);
  assert(r.title && r.summary && r.details.length);
}

const cards = releases.slice(0, 3).map((r) => `
          <article class="release-card">
            <div class="release-meta"><span>v${escape(r.version)}</span><time datetime="${r.date}">${date(r)}</time></div>
            <h3><a href="changelog.html#${id(r)}">${escape(r.title)}</a></h3>
            <p>${escape(r.summary)}</p>
            <a class="text-link release-more" href="changelog.html#${id(r)}">Что изменилось в ${escape(r.version)}</a>
          </article>`).join("");
const section = `<!-- changelog:start -->
      <section class="section wrap" id="updates" aria-labelledby="updates-title">
        <div class="section-heading">
          <div><div class="eyebrow">True Mile развивается</div><h2 id="updates-title">Что нового</h2></div>
          <p>Последние три обновления приложения.<br /><a class="text-link" href="changelog.html">Вся история изменений</a></p>
        </div>
        <div class="release-grid">${cards}
        </div>
      </section>
      <!-- changelog:end -->`;
const home = readFileSync(root + "public/index.html", "utf8");
assert(home.includes("<!-- changelog:start -->") && home.includes("<!-- changelog:end -->"));
const counterBlock = /<!-- Yandex\.Metrika counter -->[\s\S]*?<!-- \/Yandex\.Metrika counter -->/;
const withCounter = counterBlock.test(home) ? home.replace(counterBlock, () => metrika) : home.replace("<body>", () => `<body>\n${metrika}`);
const updated = withCounter.replace(/<!-- changelog:start -->[\s\S]*?<!-- changelog:end -->/, section);
const archive = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#101613" />
    <title>История изменений — True Mile</title>
    <meta name="description" content="Что нового в True Mile: история тестовых версий приложения для Android." />
    <link rel="canonical" href="https://truemile.ru/changelog.html" />
    <link rel="icon" href="favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
${metrika}
    <a class="skip-link" href="#main">К содержимому</a>
    <header class="header wrap">
      <a class="brand" href="./" aria-label="True Mile — главная"><img src="favicon.svg" width="34" height="34" alt="" /><span>true mile<span class="brand-period">.</span></span></a>
      <nav aria-label="Основная навигация"><a href="./">Главная</a><a class="nav-download" href="./#download">Скачать приложение</a></nav>
    </header>
    <main id="main" class="wrap changelog-page">
      <div class="eyebrow">От первой смены к следующей</div>
      <h1>История изменений</h1>
      <p class="changelog-intro">Все тестовые версии True Mile. Перед обновлением сохраняй JSON-экспорт и устанавливай APK без удаления приложения.</p>
      <p class="changelog-intro">Все действия с телефоном — после парковки. Новые версии проверены автоматически; испытания на телефоне продолжаются.</p>
      <div class="release-history">${releases.map((r) => `
        <article class="release-card release-full" id="${id(r)}">
          <div class="release-meta"><span>v${escape(r.version)} · тестовая версия</span><time datetime="${r.date}">${date(r)}</time></div>
          <h2>${escape(r.title)}</h2>
          <p>${escape(r.summary)}</p>
          <ul>${r.details.map((d) => `<li>${escape(d)}</li>`).join("")}</ul>
        </article>`).join("")}
      </div>
      <a class="text-link" href="./#download">Скачать актуальную версию</a>
    </main>
    <footer class="footer wrap"><a class="brand" href="./">true mile<span class="brand-period">.</span></a><p>Знай, сколько остаётся. <a href="privacy.html">Конфиденциальность</a></p><a href="./">На главную</a></footer>
  </body>
</html>
`;
for (const [path, output] of [["public/index.html", updated], ["public/changelog.html", archive]]) {
  if (process.argv.includes("--check")) assert.equal(readFileSync(root + path, "utf8"), output, `${path}: run npm run build:changelog`);
  else writeFileSync(root + path, output);
}
console.log(`Changelog: 3 homepage cards, ${releases.length} archived versions.`);
