<div align="center">
  <img src="static/img/bitcoin-cash-logo-flag.svg" height="70">
  <h4><a href="https://bch.info" target="_blank">bch.info</a></h4>
  <p>Bitcoin Cash informational website</p>
</div>

<hr>

[![Netlify Status](https://api.netlify.com/api/v1/badges/52d9f701-354f-4e58-9223-d4da49906174/deploy-status)](https://app.netlify.com/sites/bch/deploys) [![CodeFactor](https://www.codefactor.io/repository/github/bchinfo/bch.info/badge)](https://www.codefactor.io/repository/github/bchinfo/bch.info) [![Crowdin](https://badges.crowdin.net/bchinfo/localized.svg)](https://crowdin.com/project/bchinfo)

### Table of contents

- [Run the development server](#-run-the-development-server)
- [Contribute](#-contribute)
- [Deployment](#-deployment)

<hr>

### 💻 Run the development server

The site is built with [Hugo](https://gohugo.io). Install Hugo 0.170 or newer, then run:

```shell
hugo server
```

The site is served at http://localhost:1313 and reloads when a file changes. Hit `ctrl + C` to stop the server.

To build the site into `public/`, run `hugo`.

<hr>

### ➕ Contribute

##### Structure

- `hugo.toml` holds the settings and the languages.
- `/data/navigation.yaml` holds the header menus and footer columns. The homepage's "Get started" section is set in `/data/home_start.yaml`. An item without a `url` is a page we don't have yet and shows greyed out.
- `/content/` holds one file per page. It names the page's template and where its title comes from.
- `/layouts/` holds the page templates. Shared pieces are in `/layouts/_partials/`.
- `/assets/` holds the styles (`css/main.css`, plain CSS with the colours defined as variables at the top) and the scripts for the tools and the CHIPs page.
- `/data/` holds the lists shown on the pages: wallets, exchanges, explorers, nodes, developer tools, tools, community links, CHIPs and the upgrade history.
- `/lang/` holds the text of the site, one folder per language.
- `/static/` holds the images, the logo packs and the whitepaper.

##### Adding a wallet, an exchange or another link

Edit the matching file in `/data/` and open a pull request. No template needs to change.

##### Text

Templates read their text from `/lang/` with the `t.html` partial, for example `{{ partial "t.html" "index.get-started" }}` for the `get-started` key in `index.yaml`. A missing translation falls back to English.

##### Translations

English is the source; a text that has no translation shows in English. Each language's folder in `/lang/` holds:

- the same files as `/lang/en/`, with the same keys;
- `names.yaml`: the short English texts written in `/data/` (menu names, link names, notes), each with its translation. The English text is the key, so a name that changes in `/data/` needs its key changed here too;
- `about.yaml`: under `sections`, the title and body of each section of `data/about.yaml`, by its `id`;
- `upgrade-history.yaml`: under `entries`, the title, summary and body of each entry of `data/upgrade_history.yaml`, by its address on the page (the English title in small letters with dashes).

The FAQ is a page per language: `content/faq.md` in English, `content/faq.<language>.md` for the others.

##### News

The news posts are in `data/news.json`, one entry per post with its `date`, `text` and `url`. The homepage shows the latest five and `/news/` shows them all, 25 per page.

##### Search

The search box (the magnifier in the header, `/` or `Ctrl+K`) runs in the browser. When the site is built, `layouts/home.searchindex.json` writes one index per language (for example `/en/search.json`) from the pages and the lists in `/data/`, so new pages and new entries become searchable without any extra step. A page can list more of its texts for the search to look in, as keys in `/lang/`, under `search` in its front matter (`searchDesktop` for what it only shows on computers). The matching is done by [Fuse.js](https://www.fusejs.io/), kept in `/assets/js/vendor/`.

##### Formatting

The templates in `/layouts/` are formatted with [gotmplfmt](https://github.com/gohugoio/gotmplfmt), the Hugo project's template formatter. Install it from its releases page, then run:

```shell
gotmplfmt -w layouts
```

<hr>

### 🚀 Deployment

The `master` branch is automatically deployed by Netlify. The build settings and redirects are in `netlify.toml`.
