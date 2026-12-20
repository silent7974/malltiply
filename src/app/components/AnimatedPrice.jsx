"use client";
import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

const format = (n) => `₦${new Intl.NumberFormat("en-NG").format(Math.round(n || 0))}`;

// Shows a price and counts smoothly to the new number when it changes
// (for example when the buyer picks a different size or colour).
export default function AnimatedPrice({ value, className = "" }) {
  const reduce = useReducedMotion();
  const amount = Number(value) || 0;
  const mv = useMotionValue(amount);
  const text = useTransform(mv, format);

  useEffect(() => {
    if (reduce) {
      mv.set(amount);
      return;
    }
    const controls = animate(mv, amount, { duration: 0.4, ease: "easeOut" });
    return () => controls.stop();
  }, [amount, reduce]);

  return <motion.span className={className}>{text}</motion.span>;
}