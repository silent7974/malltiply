"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import formatPrice from "@/lib/utils/formatPrice";
import {
  DELIVERY_DISCOUNT_THRESHOLD,
  DELIVERY_DISCOUNT_CAP,
} from "@/lib/utils/calculateDeliveryFee";

// Only things that are true today, built from the same constants checkout uses.
export const OFFERS = [
  `₦${formatPrice(DELIVERY_DISCOUNT_CAP)} off delivery on Malltiply Originals over ₦${formatPrice(DELIVERY_DISCOUNT_THRESHOLD)}`,
  "Pickup on selected items: no delivery fee",
  "Pay by card or bank transfer, secured by Paystack",
];

// A thin strip under the category tabs. One message at a time, changing every few seconds.
export default function OfferStrip({ offers = OFFERS, every = 4500 }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduce || offers.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % offers.length), every);
    return () => clearInterval(t);
  }, [reduce, offers.length, every]);

  return (
    <div className="mx-4 mb-[8px] h-[28px] rounded-[2px] bg-[#F0F9FF] flex items-center justify-center overflow-hidden relative">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={i}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="text-[11px] font-inter font-medium text-[#005770] px-3 truncate"
        >
          {offers[i]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}