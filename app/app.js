// DealAtlas renderer: builds the stats strip, the filter controls and the
// deal grid from the data in deals.js, and re-renders on every control change.
// Everything runs locally; the only links out are the store links on cards.

import { DEALS, SKIP_ALERT, CHECKED_LABEL } from "./deals.js";
import { money, discountPct, savings, dealScore, VERDICT_LABEL } from "./format.js";

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  verdict: "All",
  sort: "score",
};

const grid = document.getElementById("grid");
const resultCount = document.getElementById("result-count");
const emptyBox = document.getElementById("empty");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const card = el("article", "card");

  const top = el("div", "card-top");
  top.append(el("span", "badge badge-off", `-${pct}%`));
  top.append(el("span", `badge badge-verdict verdict-${deal.verdict}`, VERDICT_LABEL[deal.verdict]));
  top.append(el("span", "score", `Score ${dealScore(deal)}`));
  card.append(top);

  card.append(el("h3", "card-name", deal.name));
  card.append(el("p", "card-blurb", deal.blurb));

  const meta = el("div", "card-meta");
  meta.append(el("span", "store-chip", deal.store));
  meta.append(el("span", "card-category", deal.category));
  card.append(meta);

  const prices = el("div", "card-prices");
  prices.append(el("span", "price-now", money(deal.price)));
  prices.append(el("span", "price-was", money(deal.was)));
  prices.append(el("span", "price-save", `Save ${money(savings(deal))}`));
  card.append(prices);

  card.append(el("p", "card-note", deal.note));

  const foot = el("div", "card-foot");
  foot.append(el("span", "card-source", `Source: ${deal.source} · checked Nov 28, 2026`));
  foot.append(el("span", "card-ends", deal.ends));
  card.append(foot);

  const link = el("a", "deal-link", `View deal at ${deal.store} →`);
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  card.append(link);

  return card;
}

function matches(deal) {
  if (state.category !== "All" && deal.category !== state.category) return false;
  if (state.store !== "All" && deal.store !== state.store) return false;
  if (state.verdict !== "All" && deal.verdict !== state.verdict) return false;
  if (discountPct(deal) < state.minDiscount) return false;
  if (state.query) {
    const hay = `${deal.name} ${deal.blurb} ${deal.store} ${deal.category}`.toLowerCase();
    if (!hay.includes(state.query.toLowerCase())) return false;
  }
  return true;
}

const SORTERS = {
  score: (a, b) => dealScore(b) - dealScore(a),
  discount: (a, b) => discountPct(b) - discountPct(a),
  savings: (a, b) => savings(b) - savings(a),
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
};

function render() {
  const shown = DEALS.filter(matches).sort(SORTERS[state.sort]);
  grid.replaceChildren(...shown.map(dealCard));
  const totalSave = shown.reduce((sum, d) => sum + savings(d), 0);
  resultCount.textContent = shown.length
    ? `${shown.length} of ${DEALS.length} deals · ${money(totalSave)} in total savings`
    : `0 of ${DEALS.length} deals`;
  emptyBox.hidden = shown.length !== 0;
}

function renderStats() {
  const strip = document.getElementById("stats");
  const avg = Math.round(DEALS.reduce((sum, d) => sum + discountPct(d), 0) / DEALS.length);
  const biggest = Math.max(...DEALS.map(savings));
  const trueLows = DEALS.filter((d) => d.verdict === "true-low").length;
  const stats = [
    [`${DEALS.length}`, "deals checked by hand"],
    [`-${avg}%`, "average discount"],
    [money(biggest), "biggest single saving"],
    [`${trueLows}`, "verified true lows"],
  ];
  strip.replaceChildren(
    ...stats.map(([value, label]) => {
      const box = el("div", "stat");
      box.append(el("span", "stat-value", value));
      box.append(el("span", "stat-label", label));
      return box;
    }),
  );
}

function renderCategories() {
  const bar = document.getElementById("categories");
  const names = ["All", ...new Set(DEALS.map((d) => d.category))];
  bar.replaceChildren(
    ...names.map((name) => {
      const chip = el("button", `chip${state.category === name ? " chip-active" : ""}`, name);
      chip.type = "button";
      chip.addEventListener("click", () => {
        state.category = name;
        renderCategories();
        render();
      });
      return chip;
    }),
  );
}

function fillSelect(id, values) {
  const select = document.getElementById(id);
  select.replaceChildren(
    ...values.map(([value, label]) => {
      const opt = el("option", "", label);
      opt.value = value;
      return opt;
    }),
  );
  return select;
}

function renderSkipAlert() {
  const box = document.getElementById("skip-alert");
  box.append(el("h2", "", "Fake-deal alert: one we checked and rejected"));
  box.append(el("p", "skip-name", SKIP_ALERT.name));
  box.append(el("p", "", SKIP_ALERT.text));
  const src = el("a", "skip-source", `Checked against ${SKIP_ALERT.sourceName} →`);
  src.href = SKIP_ALERT.sourceUrl;
  src.target = "_blank";
  src.rel = "noopener";
  box.append(src);
}

function init() {
  document.getElementById("checked-label").textContent = CHECKED_LABEL;
  renderStats();
  renderCategories();
  renderSkipAlert();

  const stores = ["All", ...new Set(DEALS.map((d) => d.store))];
  fillSelect("store-select", stores.map((s) => [s, s === "All" ? "All stores" : s]))
    .addEventListener("change", (e) => { state.store = e.target.value; render(); });

  fillSelect("discount-select", [[0, "Any discount"], [20, "20% off or more"], [40, "40% off or more"], [55, "55% off or more"]])
    .addEventListener("change", (e) => { state.minDiscount = Number(e.target.value); render(); });

  fillSelect("verdict-select", [["All", "Any verdict"], ...Object.entries(VERDICT_LABEL)])
    .addEventListener("change", (e) => { state.verdict = e.target.value; render(); });

  fillSelect("sort-select", [
    ["score", "Best deal score"],
    ["discount", "Biggest discount %"],
    ["savings", "Biggest saving $"],
    ["priceAsc", "Price: low to high"],
    ["priceDesc", "Price: high to low"],
  ]).addEventListener("change", (e) => { state.sort = e.target.value; render(); });

  document.getElementById("search").addEventListener("input", (e) => {
    state.query = e.target.value.trim();
    render();
  });

  render();
}

init();
