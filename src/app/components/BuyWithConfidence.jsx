"use client";
import { motion, useReducedMotion } from "framer-motion";
import { CreditCard, Truck, Store, PackageCheck } from "lucide-react";
import formatPrice from "@/lib/utils/formatPrice";
import { getAreaFee } from "@/lib/utils/calculateDeliveryFee";
import { PICKUP_POINT } from "@/lib/data/pickupPoint";

// Only things that are true today. The delivery price is the same Bolt-based price
// checkout uses (an Originals discount, or pickup, can only lower it), and the exact
// fee is always confirmed at checkout.
//   area:            the buyer's area, or null if we do not know it yet
//   onChooseArea:    opens the area picker
//   pickupAvailable: true only when this product's seller keeps stock at the pickup point
export default function BuyWithConfidence({ area, onChooseArea, pickupAvailable = false }) {
  const reduce = useReducedMotion();

  const rows = [
    {
      key: "pay",
      Icon: CreditCard,
      title: "Pay by card or bank transfer",
      note: "Secure checkout with Paystack",
    },
    {
      key: "delivery",
      Icon: Truck,
      title: area ? `Delivery to ${area}: ₦${formatPrice(getAreaFee(area))}` : "See your delivery price",
      note: "The exact fee is confirmed at checkout",
      action: { label: area ? "Change" : "Choose your area", onClick: onChooseArea },
    },
    pickupAvailable
      ? {
          key: "pickup",
          Icon: Store,
          title: `Pickup in ${PICKUP_POINT.area}: no delivery fee`,
          note: "Choose Pickup in your cart. The exact location is shared after you pay",
        }
      : {
          key: "track",
          Icon: PackageCheck,
          title: "Track your order",
          note: "Follow it from payment until it reaches you",
        },
  ];

  return (
    <div className="px-4 mt-4">
      <p className="text-[14px] font-inter font-medium text-black mb-[12px]">Buy with confidence</p>
      <div className="flex flex-col gap-[14px]">
        {rows.map(({ key, Icon, title, note, action }, i) => (
          <motion.div
            key={key}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -20px 0px" }}
            transition={{ duration: 0.3, ease: "easeOut", delay: i * 0.08 }}
            className="flex items-start gap-[12px]"
          >
            <Icon size={20} className="text-[#005770] mt-[1px] flex-shrink-0" />
            <div className="flex-1">
              <p className="text-[13px] font-inter font-medium text-black">{title}</p>
              <p className="text-[11px] font-inter text-black/50">{note}</p>
            </div>
            {action && (
              <button
                type="button"
                onClick={action.onClick}
                className="text-[12px] font-inter font-semibold text-[#005770] underline flex-shrink-0"
              >
                {action.label}
              </button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}