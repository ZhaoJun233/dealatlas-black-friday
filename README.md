# DealAtlas — Black Friday deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/ZhaoJun233/dealatlas-black-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/ZhaoJun233/dealatlas-black-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealAtlas is a static Black Friday & Cyber Monday deal finder. Every deal on
the site was found and price-checked by hand on November 28, 2026 — on the
store's own product page or in a named deals roundup — and carries the store,
the sale price, the usual price, the discount, a link to the product, the
source the price was read from, and an honest verdict (true low, strong deal,
fair price, or routine sale) with the evidence behind it. One listing we
checked and rejected is shown as a fake-deal alert.

## Layout

- `app/` — the site itself: plain static files, no build step.
  - `index.html` — page structure: header, stats, search and filter controls, deal grid.
  - `style.css` — the whole theme, including the phone layout.
  - `deals.js` — the checked deal data and the rejected listing.
  - `format.js` — money, discount and deal-score helpers.
  - `app.js` — rendering, search, filters and sorting.
- `screenshots/` — screenshots of the running site (desktop and phone).
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `vendor/makefun-frontend.ts` — the make.fun kit's dossier library, unchanged.
- `serve.ts` — a tiny local server: `node serve.ts` serves `app/` at
  http://localhost:8080.

## Run it

```sh
node serve.ts            # open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in
```

Licensed under the MIT License (see `LICENSE`).
