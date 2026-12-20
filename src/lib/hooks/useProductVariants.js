"use client";
import { useMemo, useState } from "react";
import {
  getAvailableQuantity,
  getVariantPrice,
  getMergedVariants,
  getVariantSizeValue,
  findVariant,
} from "@/lib/cartAvailability";

const same = (a, b) => String(a ?? "").toLowerCase() === String(b ?? "").toLowerCase();

// ---- Pure rules (no React), so they can be tested on their own ----

export function getColors(product) {
  return [...new Set(getMergedVariants(product).map((v) => v.color).filter(Boolean))];
}

// The sizes for one color, each marked sold out or not. Stock comes from cartAvailability.
export function getSizeOptions(product, color) {
  const values = getMergedVariants(product)
    .filter((v) => !color || !v.color || same(v.color, color))
    .map(getVariantSizeValue)
    .filter(Boolean);

  return [...new Set(values)].map((value) => ({
    value,
    soldOut: getAvailableQuantity(product, { color, size: value }) <= 0,
  }));
}

// Keep the buyer's size if it still exists in stock for the new color,
// otherwise the first size in stock, otherwise the first size.
export function chooseSize(options, preferred) {
  const keep = options.find((o) => same(o.value, preferred) && !o.soldOut);
  if (keep) return keep.value;
  return (options.find((o) => !o.soldOut) || options[0])?.value ?? null;
}

export function getSizeLabel(product) {
  const first = getMergedVariants(product).find((v) => getVariantSizeValue(v));
  if (!first) return "Size";
  if (first.size) return "Size";
  if (first.measurement) return "Measurement";
  return "Spec";
}

// ---- The hook: one place for colour / size / quantity on the product page and the cart sheet ----

export default function useProductVariants(product) {
  const id = product?._id ?? null;

  const defaults = useMemo(() => {
    const color = getColors(product)[0] ?? null;
    return { color, size: chooseSize(getSizeOptions(product, color), null) };
  }, [product]);

  // The selection belongs to one product. Opening another product starts fresh,
  // with no effect and no flash of an empty selection.
  const [sel, setSel] = useState({ id: null, color: null, size: null, quantity: 1 });
  const current = sel.id === id ? sel : { id, ...defaults, quantity: 1 };

  const update = (fn) =>
    setSel((prev) => fn(prev.id === id ? prev : { id, ...defaults, quantity: 1 }));

  const selectColor = (color) =>
    update((prev) => ({
      ...prev,
      color,
      size: chooseSize(getSizeOptions(product, color), prev.size),
      quantity: 1,
    }));
  const selectSize = (size) => update((prev) => ({ ...prev, size, quantity: 1 }));
  const setQuantity = (quantity) => update((prev) => ({ ...prev, quantity }));

  const { color, size, quantity } = current;
  const stock = product ? getAvailableQuantity(product, { color, size }) : 0;

  return {
    colors: getColors(product),
    sizeOptions: getSizeOptions(product, color),
    sizeLabel: getSizeLabel(product),
    color,
    size,
    quantity,
    selectColor,
    selectSize,
    setQuantity,
    price: product ? getVariantPrice(product, { color, size }) : 0,
    stock,
    sku: findVariant(product, { color, size })?.sku ?? product?.sku ?? "N/A",
    isOutOfStock: stock <= 0,
    imageIndexForColor: (c) =>
      (product?.images || []).findIndex((img) => same(img.color, c)),
  };
}