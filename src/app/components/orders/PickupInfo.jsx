"use client";
import { motion, useReducedMotion } from "framer-motion";
import { PICKUP_POINT } from "@/lib/data/pickupPoint";

// The pickup block for a PAID pickup order. The phone number arrives on
// order.pickupContactPhone, added by the server (withPickupContact) for paid orders only.
export default function PickupInfo({ order, compact = false }) {
  const reduce = useReducedMotion();
  const reference = String(order._id).slice(-8);
  const buyerName = order.shippingAddress?.fullName || order.guestInfo?.fullName;
  const phone = order.pickupContactPhone;

  const text = compact ? "text-[11px]" : "text-[14px]";

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`rounded-[6px] bg-[#F0F9FF] ${compact ? "p-[8px] mt-[8px]" : "p-[12px]"}`}
    >
      <p className={`${text} font-inter font-medium text-[#005770]`}>
        Pickup: {PICKUP_POINT.name}, {PICKUP_POINT.area}
      </p>
      <p className={`${text} font-inter text-black mt-[2px]`}>
        {phone ? (
          <>
            Call{" "}
            <a href={`tel:${phone.replace(/\s+/g, "")}`} className="font-semibold text-[#005770] underline">
              {phone}
            </a>{" "}
            at the estate gate.
          </>
        ) : (
          "We will send you the number to call at the estate gate shortly."
        )}
      </p>
      <p className={`${text} font-inter text-black/70 mt-[2px]`}>
        At handover, give your order reference <span className="font-semibold text-black">{reference}</span>
        {buyerName ? <> and your name, <span className="font-semibold text-black">{buyerName}</span></> : null}.
      </p>
    </motion.div>
  );
}