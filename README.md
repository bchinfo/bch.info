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

The site is built with [Hugo](https://gohugo.io). Install the version pinned in [`netlify.toml`](netlify.toml), then run:

```shell
hugo server
```

The site is served at http://localhost:1313 and reloads when a file changes. Hit `ctrl + C` to stop the server.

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

The footer's "This site is powered by Netlify" link is switched by `netlify` under `[params]` in `hugo.toml`. A site hosted elsewhere sets it to `false` (or sets the `HUGO_PARAMS_NETLIFY` environment variable to `false`).
