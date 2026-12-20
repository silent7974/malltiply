// lib/cartAvailability.js
//
// Single source of truth for "how many of THIS exact product/color/size
// combination are actually in stock right now". Used by every cart route
// so the number a user sees is always computed live from the product,
// never a frozen snapshot stored somewhere else.
//
// The matching logic intentionally mirrors the `mergedVariants` /
// `activeVariant` logic in product/[slug]/page.jsx, so the backend and
// frontend can never disagree about which variant a color/size refers to.

function normalize(val) {
  return val ? String(val).toLowerCase() : null;
}

export function getAvailableQuantity(product, { color, size } = {}) {
  if (!product) return 0;

  // Base variant: product.variants is a single object (not an array) on
  // your schema. Wrap it so it can be merged with variantColumns the same
  // way the product page does. Filter out an empty/unset variants object
  // (e.g. {color: undefined, size: undefined, measurement: undefined}),
  // since that shouldn't count as "a variant" at all.
  const rawVariants = product.variants;
  const baseVariants = (
    Array.isArray(rawVariants)
      ? rawVariants
      : rawVariants && typeof rawVariants === "object"
      ? [rawVariants]
      : []
  )
    .filter((v) => v && (v.color || v.size || v.measurement || v.memory || v.ram))
    .map((v) => ({ ...v, quantity: v.quantity ?? product.quantity }));

  const extraVariants = Array.isArray(product.variantColumns) ? product.variantColumns : [];
  const mergedVariants = [...baseVariants, ...extraVariants];

  // No variants at all — simple product, its own `quantity` is the truth.
  if (mergedVariants.length === 0) {
    return product.quantity ?? 0;
  }

  const match = mergedVariants.find((v) => {
    const colorMatches = !v.color || !color ? true : normalize(v.color) === normalize(color);

    const variantSizeValue = v.size ?? v.measurement ?? v.memory ?? v.ram ?? null;
    const sizeMatches =
      !variantSizeValue || !size ? true : normalize(variantSizeValue) === normalize(size);

    return colorMatches && sizeMatches;
  });

  // Fail safe to 0 rather than pretending unlimited stock is available if
  // we genuinely can't find the variant being asked about.
  return match ? match.quantity ?? product.quantity ?? 0 : 0;
}

// Sibling to getAvailableQuantity — same variant-matching logic, but
// resolves the correct PRICE for a given color/size instead of stock.
// Critical: this is what prevents a variant priced above/below the base
// product from silently being charged at the wrong amount.
export function getVariantPrice(product, { color, size } = {}) {
  if (!product) return 0;

  const rawVariants = product.variants;
  const baseVariants = (
    Array.isArray(rawVariants)
      ? rawVariants
      : rawVariants && typeof rawVariants === "object"
      ? [rawVariants]
      : []
  )
    .filter((v) => v && (v.color || v.size || v.measurement || v.memory || v.ram))
    .map((v) => ({ ...v, price: v.price ?? product.price }));

  const extraVariants = Array.isArray(product.variantColumns) ? product.variantColumns : [];
  const mergedVariants = [...baseVariants, ...extraVariants];

  if (mergedVariants.length === 0) {
    return product.price ?? 0;
  }

  const match = mergedVariants.find((v) => {
    const colorMatches = !v.color || !color ? true : normalize(v.color) === normalize(color);

    const variantSizeValue = v.size ?? v.measurement ?? v.memory ?? v.ram ?? null;
    const sizeMatches =
      !variantSizeValue || !size ? true : normalize(variantSizeValue) === normalize(size);

    return colorMatches && sizeMatches;
  });

  // Fall back to base price if no exact variant match — never silently
  // charge 0.
  return match ? match.price ?? product.price ?? 0 : product.price ?? 0;
}

// Resolves the correct product IMAGE for a given color, so a cart item
// always shows the photo of the color the buyer actually picked instead
// of always defaulting to images[0].
export function getVariantImage(product, { color } = {}) {
  if (!product) return "";

  const images = Array.isArray(product.images) ? product.images : [];
  if (images.length === 0) return "";

  if (color) {
    const match = images.find((img) => normalize(img.color) === normalize(color));
    if (match) return match.url;
  }

  // No color given, or no image tagged for that color — fall back to
  // the first image exactly as before, so untagged products keep working.
  return images[0]?.url || "";
}

// ---------------------------------------------------------------------------
// Added 20 Dec 2026 for the buyer screens (product page, cart sheet, homepage).
// Paste at the BOTTOM of lib/cartAvailability.js. Nothing above this line changes.
//
// Rule kept in one place: stock and price still come from getAvailableQuantity()
// and getVariantPrice() above. These helpers only list and find variants, so the
// screens never keep their own copy of the matching rules.
// ---------------------------------------------------------------------------

// The size-like value of a variant: size, or measurement / memory / ram
export function getVariantSizeValue(v) {
  return v?.size ?? v?.measurement ?? v?.memory ?? v?.ram ?? null;
}

// Base variant + variantColumns, with the same empty-variant filter as above
export function getMergedVariants(product) {
  if (!product) return [];

  const rawVariants = product.variants;
  const baseVariants = (
    Array.isArray(rawVariants)
      ? rawVariants
      : rawVariants && typeof rawVariants === "object"
      ? [rawVariants]
      : []
  )
    .filter((v) => v && (v.color || v.size || v.measurement || v.memory || v.ram))
    .map((v) => ({
      ...v,
      price: v.price ?? product.price,
      sku: v.sku ?? product.sku,
      quantity: v.quantity ?? product.quantity,
    }));

  const extraVariants = (Array.isArray(product.variantColumns) ? product.variantColumns : []).map(
    (v) => ({
      ...v,
      price: v.price ?? product.price,
      sku: v.sku ?? product.sku,
      quantity: v.quantity ?? product.quantity,
    })
  );

  return [...baseVariants, ...extraVariants];
}

// The variant a color/size refers to (same matching as getAvailableQuantity)
export function findVariant(product, { color, size } = {}) {
  return (
    getMergedVariants(product).find((v) => {
      const colorMatches = !v.color || !color ? true : normalize(v.color) === normalize(color);
      const variantSizeValue = getVariantSizeValue(v);
      const sizeMatches =
        !variantSizeValue || !size ? true : normalize(variantSizeValue) === normalize(size);
      return colorMatches && sizeMatches;
    }) || null
  );
}

// Everything in stock across all colors and sizes (used for "Almost gone")
export function getTotalQuantity(product) {
  if (!product) return 0;
  const variants = getMergedVariants(product);
  if (variants.length === 0) return product.quantity ?? 0;
  return variants.reduce(
    (sum, v) =>
      sum + getAvailableQuantity(product, { color: v.color, size: getVariantSizeValue(v) }),
    0
  );
}