"use client"

import { motion, useReducedMotion } from "framer-motion"
import ProductCard from "./ProductCard"

export default function ProductGrid({ products }) {
  const reduce = useReducedMotion()

  if (!products?.length) {
    return (
      <p className="col-span-2 text-center text-gray-400">No products found.</p>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-[5px] px-2">
      {products.map((product, index) => (
        // Each card rises in once, when it first scrolls into view.
        // Only the first 8 are staggered, so later cards never wait.
        <motion.div
          key={product._id}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -40px 0px" }}
          transition={{ duration: 0.35, ease: "easeOut", delay: index < 8 ? index * 0.04 : 0 }}
        >
          <ProductCard product={product} index={index} />
        </motion.div>
      ))}
    </div>
  )
}