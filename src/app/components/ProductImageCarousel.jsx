"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const HINT_KEY = "malltiply_swipe_hint_seen";

// Pure rule for "did the swipe go far enough?" (kept separate so it can be tested).
// Returns the new image index. A swipe must pass 20% of the width.
export function decideSwipe({ offset, width, index, count }) {
  const threshold = (width || 1) * 0.2;
  if (offset < -threshold && index < count - 1) return index + 1;
  if (offset > threshold && index > 0) return index - 1;
  return index;
}

// One swipeable image carousel for the whole site (product page, full-screen viewer,
// cart sheet). The parent owns `index`, so two carousels can stay in sync.
//   hint: nudge the track once, on a buyer's first visit, to show it can be swiped
export default function ProductImageCarousel({
  images = [],
  index,
  onIndexChange,
  onImageClick,
  hint = false,
  className = "relative overflow-hidden",
  imageClassName = "w-full h-[416px] object-cover flex-shrink-0 bg-[#f8f9fa]",
  dotsClassName = "bottom-2",
  inactiveDot = "rgba(0,0,0,0.5)",
}) {
  const rootRef = useRef(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const axis = useRef(null); // null until we know if the finger goes sideways or up/down
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hintOffset, setHintOffset] = useState(0);

  // One-time "this is swipeable" nudge
  useEffect(() => {
    if (!hint || images.length <= 1) return;
    let seen = true;
    try { seen = Boolean(localStorage.getItem(HINT_KEY)); } catch { return; }
    if (seen) return;

    const out = setTimeout(() => setHintOffset(-28), 700);
    const back = setTimeout(() => setHintOffset(0), 1000);
    const mark = setTimeout(() => {
      try { localStorage.setItem(HINT_KEY, "1"); } catch {}
    }, 1300);
    return () => { clearTimeout(out); clearTimeout(back); clearTimeout(mark); };
  }, [hint, images.length]);

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    axis.current = null;
  };

  const onTouchMove = (e) => {
    if (axis.current === "y") return; // the buyer is scrolling the page, leave it alone
    const dx = e.touches[0].clientX - startX.current;
    const dy = e.touches[0].clientY - startY.current;

    if (axis.current === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      axis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axis.current === "y") return;
      setIsDragging(true);
    }
    setDragOffset(dx);
  };

  const finish = () => {
    if (axis.current === "x") {
      const width = rootRef.current?.offsetWidth || 1;
      const next = decideSwipe({ offset: dragOffset, width, index, count: images.length });
      if (next !== index) onIndexChange?.(next);
    }
    axis.current = null;
    setDragOffset(0);
    setIsDragging(false);
  };

  const trackOffset = dragOffset + hintOffset;

  return (
    <div
      ref={rootRef}
      className={className}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={finish}
      onTouchCancel={finish}
    >
      <div
        className={`flex h-full ${isDragging ? "" : "transition-transform duration-300 ease-out"}`}
        style={{ transform: `translateX(calc(-${index * 100}% + ${trackOffset}px))` }}
      >
        {images.length > 0 ? (
          images.map((img, i) => (
            <img
              key={i}
              src={img.url}
              alt={`product-image-${i}`}
              onClick={onImageClick}
              className={`${imageClassName} ${onImageClick ? "cursor-pointer" : ""}`}
            />
          ))
        ) : (
          <img src="/placeholder.png" alt="placeholder" className={imageClassName} />
        )}
      </div>

      {images.length > 1 && (
        <div className={`absolute left-0 right-0 flex justify-center items-center gap-[6px] ${dotsClassName}`}>
          {images.map((_, i) => (
            <motion.div
              key={i}
              className="rounded-full"
              animate={{
                width: index === i ? 8 : 6,
                height: index === i ? 8 : 6,
                backgroundColor: index === i ? "#ffffff" : inactiveDot,
              }}
              transition={{ duration: 0.25 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}