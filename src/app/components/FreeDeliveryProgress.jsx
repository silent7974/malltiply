"use client";
import { motion, useReducedMotion } from "framer-motion";
import formatPrice from "@/lib/utils/formatPrice";
import {
  DELIVERY_DISCOUNT_THRESHOLD,
  DELIVERY_DISCOUNT_CAP,
} from "@/lib/utils/calculateDeliveryFee";

// A bar that shows how close the Malltiply Originals items are to the delivery discount.
// `originalsTotal` comes from the server quote (the same number that decides the fee).
export default function FreeDeliveryProgress({ originalsTotal = 0 }) {
  const reduce = useReducedMotion();
  const unlocked = originalsTotal >= DELIVERY_DISCOUNT_THRESHOLD;
  const pct = Math.min(100, Math.round((originalsTotal / DELIVERY_DISCOUNT_THRESHOLD) * 100));

  return (
    <div className="mt-[8px]">
      <div className="h-[6px] w-full rounded-full bg-[#EEEEEE] overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-[#2A9CBC]"
          initial={reduce ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
        />
      </div>
      {/* The key makes the sentence fade in again when it changes */}
      <motion.p
        key={unlocked ? "unlocked" : "locked"}
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={`mt-[4px] text-[10px] font-inter ${
          unlocked ? "text-[#1A7709] font-semibold" : "text-[#005770]"
        }`}
      >
        {unlocked
          ? `₦${formatPrice(DELIVERY_DISCOUNT_CAP)} off delivery unlocked`
          : `Add ₦${formatPrice(DELIVERY_DISCOUNT_THRESHOLD - originalsTotal)} more of Malltiply Originals to get ₦${formatPrice(DELIVERY_DISCOUNT_CAP)} off delivery`}
      </motion.p>
    </div>
  );
}