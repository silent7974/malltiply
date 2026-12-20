"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import formatPrice from "@/lib/utils/formatPrice";
import {
  DELIVERY_DISCOUNT_THRESHOLD,
  DELIVERY_DISCOUNT_CAP,
} from "@/lib/utils/calculateDeliveryFee";

const KEY = "malltiply_offer_card_dismissed_at";
const DAY = 24 * 60 * 60 * 1000;

// True when the buyer closed the card less than `days` ago
export function wasDismissedRecently(stored, now = Date.now(), days = 3) {
  const t = Number(stored);
  return Number.isFinite(t) && t > 0 && now - t < days * DAY;
}

// A small card at the bottom of the screen. It never blocks the page, appears after a short
// pause, and once closed stays away for 3 days.
export default function OfferCard({ delay = 4000, days = 3, onShow, onDismiss }) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored = null;
    try { stored = localStorage.getItem(KEY); } catch {}
    if (wasDismissedRecently(stored, Date.now(), days)) return;

    const t = setTimeout(() => {
      setVisible(true);
      onShow?.();
    }, delay);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    setVisible(false);
    try { localStorage.setItem(KEY, String(Date.now())); } catch {}
    onDismiss?.();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="complementary"
          aria-label="Delivery offer"
          initial={reduce ? false : { y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="fixed bottom-4 left-4 right-4 z-30 mx-auto max-w-[400px] rounded-[12px] bg-white border border-black/10 shadow-xl p-3 flex items-start gap-3"
        >
          <div className="flex-1">
            <p className="text-[14px] font-inter font-semibold text-[#005770]">
              ₦{formatPrice(DELIVERY_DISCOUNT_CAP)} off delivery
            </p>
            <p className="text-[12px] font-inter text-black/60 mt-[2px]">
              On Malltiply Originals orders over ₦{formatPrice(DELIVERY_DISCOUNT_THRESHOLD)}. Applied
              automatically at checkout.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close offer"
            onClick={close}
            className="w-[28px] h-[28px] rounded-full flex items-center justify-center flex-shrink-0"
          >
            <X size={16} className="text-black/50" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}