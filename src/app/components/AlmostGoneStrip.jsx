"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { getTotalQuantity } from "@/lib/cartAvailability";

// Products with 1 to 3 left in total (all colours and sizes together).
// The number comes from real stock, so nothing is shown when nothing is almost gone.
export function getAlmostGone(products = [], max = 8) {
  return products
    .map((p) => ({ product: p, left: getTotalQuantity(p) }))
    .filter(({ left }) => left >= 1 && left <= 3)
    .sort((a, b) => a.left - b.left)
    .slice(0, max);
}

export default function AlmostGoneStrip({ products }) {
  const reduce = useReducedMotion();
  const items = getAlmostGone(products);
  if (items.length === 0) return null;

  return (
    <section className="mt-[8px] mb-[8px]" aria-label="Almost gone">
      <p className="px-4 text-[14px] font-inter font-semibold text-black mb-[8px]">Almost gone</p>
      <div className="flex gap-[8px] overflow-x-auto scrollbar-hide px-4">
        {items.map(({ product, left }, i) => (
          <motion.div
            key={product._id}
            initial={reduce ? false : { opacity: 0, x: 16 }}
            whileInView={reduce ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, ease: "easeOut", delay: Math.min(i, 5) * 0.05 }}
            className="w-[104px] flex-shrink-0"
          >
            <Link href={`/product/${product.slug}`}>
              <div className="relative w-[104px] h-[104px] rounded-[4px] overflow-hidden bg-[#f8f9fa]">
                <img
                  src={product.images?.[0]?.url || "/placeholder.png"}
                  alt={product.productName}
                  className="w-full h-full object-cover"
                />
                <span className="absolute left-[4px] bottom-[4px] rounded-full bg-black/70 text-white text-[10px] font-inter font-semibold px-[6px] py-[2px]">
                  Only {left} left
                </span>
              </div>
              <p className="mt-[4px] text-[11px] font-inter text-black/60 truncate">{product.productName}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}