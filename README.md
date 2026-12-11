<div align="center">
  <img src="static/img/bitcoin-cash-logo-flag.svg" height="70">
  <h4><a href="https://bch.info" target="_blank">bch.info</a> · <a href="https://bitcoincash.org" target="_blank">bitcoincash.org</a></h4>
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

For the pinned, project-local macOS setup (no system installation):

```shell
sh scripts/setup-hugo.sh
sh scripts/preview.sh
```

Open http://localhost:1313/en/ directly. This is the Hugo rebuild; it does not use npm or Gulp. The scripts enforce the version in `netlify.toml`. To run the Netlify build locally: `sh scripts/hugo.sh --gc --minify`.

After building, run `python3 scripts/check-site.py public` to check internal links, assets, anchors, search destinations and core journey sections.

Run `sh scripts/check-local.sh` for an isolated all-language build, internal link checks, JavaScript syntax and diff whitespace checks. Each invocation uses a separate temporary build/cache.

To build the site into `public/`, run `hugo`.

<hr>

### ➕ Contribute

We are happy to receive contributions: open a pull request.

- To add or change a wallet, an exchange or another link, edit the matching file in `/data/`.
- The site's text is in `/lang/`, one folder per language.
- After changing a template, format it with [gotmplfmt](https://github.com/gohugoio/gotmplfmt): `gotmplfmt -w layouts`.

<hr>

### 🚀 Deployment

The `master` branch is automatically deployed by Netlify. The build settings and redirects are in `netlify.toml`.

The site's domain comes from `baseURL` in `hugo.toml`. To build the site for another domain, pass its address (or set the `HUGO_BASEURL` environment variable):

```shell
hugo --baseURL https://bitcoincash.org/
```
