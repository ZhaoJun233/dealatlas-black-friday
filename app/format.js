// Small formatting and scoring helpers shared by the deal renderer.

// "$1,399.99" style money formatting.
export function money(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Whole-percent discount of a sale price against its usual price.
export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, deal.was - deal.price);
}

// A transparent 10-99 score: mostly the size of the cut, adjusted by the
// verdict, so a deep honest discount outranks a shallow or routine one.
const VERDICT_BONUS = { "true-low": 12, strong: 6, fair: 0, routine: -8 };

export function dealScore(deal) {
  const raw = Math.round(discountPct(deal) * 1.05) + (VERDICT_BONUS[deal.verdict] ?? 0);
  return Math.min(99, Math.max(10, raw));
}

export const VERDICT_LABEL = {
  "true-low": "True low",
  strong: "Strong deal",
  fair: "Fair price",
  routine: "Routine sale",
};
