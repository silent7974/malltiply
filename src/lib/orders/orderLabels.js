// One place for the words used for pickup orders. Pickup uses the SAME four order
// statuses as delivery, so sellers change nothing:
//   processing = Preparing, shipped = Ready for pickup, delivered = Collected.

export const isPickupOrder = (order) => order?.shippingMethod === "pickup";

export const DELIVERY_TRACKER_LABELS = ["Paid", "Preparing", "On the way", "Delivered"];
export const PICKUP_TRACKER_LABELS = ["Paid", "Preparing", "Ready for pickup", "Collected"];

export const trackerLabels = (order) =>
  isPickupOrder(order) ? PICKUP_TRACKER_LABELS : DELIVERY_TRACKER_LABELS;

// Words on the coloured status badge. Only the ones that differ from delivery.
const PICKUP_BADGES = { processing: "Preparing", shipped: "Ready for pickup", delivered: "Collected" };

export const badgeLabel = (order, fallback) =>
  (isPickupOrder(order) && PICKUP_BADGES[order.orderStatus]) || fallback;

// The sentence next to "Pickup status:" in the order details
export const PICKUP_STATUS_LINES = {
  pending: "We're preparing your order",
  processing: "Your order is being packed",
  shipped: "Your order is ready for pickup",
  delivered: "Collected",
  returned: "Return in progress",
};

// Show the gate details only while the buyer still has to collect
export const needsPickupInfo = (order) =>
  isPickupOrder(order) && ["pending", "processing", "shipped"].includes(order.orderStatus);