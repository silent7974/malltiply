"use client";
import { motion, useReducedMotion } from "framer-motion";

// Order progress. On open, the line fills and each step lights up in turn;
// the current step gently pulses. `labels` has one name per step, so a pickup
// order can use "Ready for pickup" and "Collected" later with no other change.
export default function OrderTracker({ labels, currentIndex }) {
  const reduce = useReducedMotion();
  const last = labels.length - 1;
  const stepDelay = 0.3;
  const progress = currentIndex > 0 && last > 0 ? Math.min(currentIndex, last) / last : 0;

  return (
    <div className="relative">
      {/* Track: from the centre of the first dot to the centre of the last */}
      <div
        className="absolute top-[12px] h-[8px] rounded-full bg-[#EEEEEE] overflow-hidden"
        style={{ left: `${50 / labels.length}%`, right: `${50 / labels.length}%` }}
      >
        <motion.div
          className="h-full bg-[#2A9CBC]"
          initial={reduce ? false : { width: 0 }}
          animate={{ width: `${progress * 100}%` }}
          transition={{
            duration: reduce ? 0 : stepDelay * Math.max(currentIndex, 1),
            ease: "linear",
          }}
        />
      </div>

      <div className="relative grid" style={{ gridTemplateColumns: `repeat(${labels.length}, 1fr)` }}>
        {labels.map((label, i) => {
          const reached = i <= currentIndex;
          const pulsing = i === currentIndex && !reduce;
          return (
            <div key={label} className="flex flex-col items-center">
              <motion.div
                className="w-[32px] h-[32px] rounded-full"
                initial={reduce ? false : { scale: 0.7, backgroundColor: "#EEEEEE" }}
                animate={{
                  scale: 1,
                  backgroundColor: reached ? "#2A9CBC" : "#EEEEEE",
                  boxShadow: pulsing
                    ? ["0 0 0 0 rgba(42,156,188,0.5)", "0 0 0 10px rgba(42,156,188,0)"]
                    : "0 0 0 0 rgba(42,156,188,0)",
                }}
                transition={{
                  delay: reduce ? 0 : i * stepDelay,
                  duration: 0.3,
                  boxShadow: pulsing
                    ? { delay: i * stepDelay + 0.3, duration: 1.4, repeat: Infinity, ease: "easeOut" }
                    : { duration: 0 },
                }}
              />
              <span
                className={`mt-[6px] text-[10px] font-inter text-center ${
                  reached ? "text-black" : "text-black/40"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}