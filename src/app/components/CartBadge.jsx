"use client";
import { useEffect, useRef } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";

// The little number on the cart icon. It pops when the count CHANGES, and stays
// still when the page first loads or when the sticky header slides in.
export default function CartBadge({ count }) {
  const controls = useAnimationControls();
  const reduce = useReducedMotion();
  const previous = useRef(count);

  useEffect(() => {
    if (previous.current !== count && count > 0 && !reduce) {
      controls.start({
        scale: [1, 1.6, 1],
        transition: { duration: 0.35, ease: "easeOut" },
      });
    }
    previous.current = count;
  }, [count]);

  if (!count) return null;

  return (
    <motion.div
      animate={controls}
      className="absolute flex items-center justify-center"
      style={{
        top: "-4px", right: "-6px",
        width: "18px", height: "14px",
        borderRadius: "8px",
        backgroundColor: "#005770",
        color: "#ffffff",
        fontSize: "8px",
        fontFamily: "Inter",
        fontWeight: 600,
      }}
    >
      {count}
    </motion.div>
  );
}