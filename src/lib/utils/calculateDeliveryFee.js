// src/lib/utils/calculateDeliveryFee.js
//
// Turns the real Bolt quotes in lib/data/deliveryQuotes.js into the delivery
// price a buyer pays. Same function name and inputs as before, so the
// checkout does not need to change.
//
// Rule: price = the HIGHEST Bolt quote for that place + 5%, rounded UP to the
// next 100 naira. Bolt moves a little from hour to hour; the 5% and the
// rounding are what stop Malltiply from losing money when it does.

import { DELIVERY_AREA_DATA, DELIVERY_GROUPS } from "@/lib/data/deliveryQuotes";

// Delivery discount: when the Malltiply Originals items in an order add up to at
// least the threshold, Malltiply covers up to DELIVERY_DISCOUNT_CAP of the delivery
// fee. The buyer pays the rest (never below 0). See computeDelivery() below.
export const DELIVERY_DISCOUNT_THRESHOLD = 36000;
export const DELIVERY_DISCOUNT_CAP = 3000;

// Old name, kept so nothing breaks. New code should use DELIVERY_DISCOUNT_THRESHOLD.
export const FREE_DELIVERY_THRESHOLD = DELIVERY_DISCOUNT_THRESHOLD;

const BUFFER_PERCENT = 5;

// Whole-number maths on purpose: 6000 * 1.05 in decimals can come out as
// 6300.000000000001 and round up to 6400 by mistake.
function feeFromQuotes(quotes) {
  const used = quotes.filter((q) => !q.ignore).map((q) => q.fee);
  if (used.length === 0) return null;
  const highest = Math.max(...used);
  return Math.ceil((highest * (100 + BUFFER_PERCENT)) / 10000) * 100;
}

// Every place with its price attached, in the order the buyer sees them
export const DELIVERY_AREAS = DELIVERY_AREA_DATA
  .map((area) => ({ ...area, fee: feeFromQuotes(area.quotes) }))
  .filter((area) => area.fee !== null);

export { DELIVERY_GROUPS };

// "My place is not on the list": priced at the top of the card, so Malltiply
// never loses on an unknown far place. The buyer can also WhatsApp for a quote.
export const OTHER_AREA_FEE = Math.max(...DELIVERY_AREAS.map((a) => a.fee));
export const OTHER_AREA = { id: "other", label: "Other area in Abuja", fee: OTHER_AREA_FEE };

const same = (a, b) =>
  String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

/**
 * Delivery price for one place.
 * - exact place name (what the area picker saves)  -> that place's price
 * - an OLD saved district such as "Apo"            -> the most expensive place in it (safe)
 * - anything else                                  -> OTHER_AREA_FEE
 */
export function getAreaFee(name) {
  const exact = DELIVERY_AREAS.find((a) => same(a.label, name) || same(a.id, name));
  if (exact) return exact.fee;

  const inDistrict = DELIVERY_AREAS.filter((a) => same(a.district, name));
  if (inDistrict.length > 0) return Math.max(...inDistrict.map((a) => a.fee));

  return OTHER_AREA_FEE;
}

/**
 * Decides what delivery costs for an order. The SERVER runs this and its answer
 * is the one that counts. The browser only shows what the server says.
 *
 * - method "pickup": no delivery fee.
 * - Otherwise the full fee is the Bolt price for the buyer's area (+5%). When the
 *   Malltiply Originals items add up to the threshold, Malltiply covers up to
 *   DELIVERY_DISCOUNT_CAP of it. Other sellers' items in the same cart do not
 *   block this (and do not count toward it).
 *
 * Returns { fee (what the buyer pays), fullFee, covered, free, reason }.
 * reason: "pickup" | "originals-free" | "originals-discount" | "below-threshold" | "no-originals"
 */
export function computeDelivery({ originalsTotal = 0, area, method = "delivery" }) {
  if (method === "pickup") {
    return { fee: 0, fullFee: 0, covered: 0, free: false, reason: "pickup" };
  }

  const fullFee = getAreaFee(area);
  const qualifies = originalsTotal >= DELIVERY_DISCOUNT_THRESHOLD;
  const covered = qualifies ? Math.min(DELIVERY_DISCOUNT_CAP, fullFee) : 0;
  const fee = fullFee - covered;

  let reason;
  if (qualifies) reason = fee === 0 ? "originals-free" : "originals-discount";
  else reason = originalsTotal > 0 ? "below-threshold" : "no-originals";

  return { fee, fullFee, covered, free: qualifies && fee === 0, reason };
}

// Old name, kept so nothing breaks. It NEVER discounts, because it cannot know
// who the sellers are. Use computeDelivery() instead.
export function calculateDeliveryFee(_orderTotal, area) {
  return getAreaFee(area);
}