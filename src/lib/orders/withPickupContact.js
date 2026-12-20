// For PAID orders only (the buyer and guest order routes only return paid orders).
// Adds the phone number to call at the estate gate, taken from the environment so it
// never appears in the code or in an unpaid order.
export function withPickupContact(order) {
  const o = typeof order?.toObject === "function" ? order.toObject() : { ...order };
  if (o.shippingMethod === "pickup") {
    o.pickupContactPhone = process.env.PICKUP_CONTACT_PHONE || null;
  }
  return o;
}