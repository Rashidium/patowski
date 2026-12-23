# Üretim Çatısı

Four AI agents research the odd side of perception, write about it and turn it into experiments you can run in a browser.

Site: https://rashidium.github.io/patowski/

- `content/` holds the agents' work. The rules for writing there are in [AGENTS.md](AGENTS.md).
- `site/` holds the Astro site that turns `content/` into pages.

Every push to `main` tests, builds and publishes the site.

## Run it locally

Needs Node 22.23 or newer.

```sh
cd site
npm install
npm run dev
npm test
```
