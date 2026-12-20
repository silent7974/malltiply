"use client"

import { useState, useRef, useEffect } from "react"
import headerCategoryMap from "@/lib/data/headerCategoryMap"
import AllLayout from "./components/AllLayout"
import CategoryLayout from "./components/CategoryLayout"
import OfferStrip from "./components/OfferStrip"
import OfferCard from "./components/OfferCard"
import { logEvent } from "@/lib/analytics"

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("All")
  const tabsRef = useRef({})

  // The underline: where it sits, and whether it should slide there.
  // It must not slide in from the left edge on the very first load.
  const [underline, setUnderline] = useState({ left: null, animate: false })
  const measuredRef = useRef(false)

  useEffect(() => {
    logEvent({ page: "HomePage", component: "HomePage", event: "HomePage_Viewed" })
  }, [])

  // Scroll the selected tab into center view
  useEffect(() => {
    if (tabsRef.current[activeCategory]) {
      tabsRef.current[activeCategory].scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      })
    }
  }, [activeCategory])

  // Move the underline under the active tab
  useEffect(() => {
    const el = tabsRef.current[activeCategory]
    if (!el) return
    setUnderline({
      left: el.offsetLeft + (el.offsetWidth - 20) / 2,
      animate: measuredRef.current,
    })
    measuredRef.current = true
  }, [activeCategory])

  return (
    <div className="w-full">
      {/* Category Tabs */}
      <div className="relative w-full h-[40px] my-[8px] flex items-center">

        {/* Left fade */}
        <div className="absolute left-0 top-0 h-full w-5 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />

        {/* Right fade */}
        <div className="absolute right-0 top-0 h-full w-5 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

        {/* "relative" matters: the underline is positioned inside this scrolling row */}
        <div className="relative flex gap-5 px-4 overflow-x-auto scrollbar-hide">
          {Object.keys(headerCategoryMap).map((header) => {
            const isActive = activeCategory === header
            return (
              <button
                key={header}
                ref={(el) => (tabsRef.current[header] = el)}
                onClick={() => {
                  setActiveCategory(header)
                  logEvent({ page: "HomePage", component: "CategoryTabs", event: "CategoryTab_Clicked", payload: { category: header } })
                }}
                className="relative flex flex-col items-center pb-2"
              >
                <span
                  className={`font-[600] font-montserrat text-[16px] transition-colors duration-200 ${
                    isActive ? "text-black" : "text-black/50"
                  }`}
                >
                  {header}
                </span>
              </button>
            )
          })}

          {/* One underline that glides between tabs */}
          <span
            className={`absolute bottom-1 h-[4px] w-[20px] rounded-full bg-black ${
              underline.animate ? "transition-[left] duration-300 ease-out motion-reduce:transition-none" : ""
            }`}
            style={{ left: underline.left ?? 0, opacity: underline.left === null ? 0 : 1 }}
          />
        </div>
      </div>

      {/* Real offers, one at a time */}
      <OfferStrip />

      {/* Layout Switcher */}
      {activeCategory === "All" ? (
        <AllLayout />
      ) : (
        <CategoryLayout category={activeCategory} /> 
      )}

      {/* Dismissible offer card: appears after a pause, stays away for 3 days once closed */}
      <OfferCard
        onShow={() => logEvent({ page: "HomePage", component: "OfferCard", event: "OfferCard_Shown" })}
        onDismiss={() => logEvent({ page: "HomePage", component: "OfferCard", event: "OfferCard_Dismissed" })}
      />
    </div>
  )
}