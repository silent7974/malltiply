import nodemailer from "nodemailer"
import { PICKUP_POINT } from "@/lib/data/pickupPoint"
import { withPickupContact } from "@/lib/orders/withPickupContact"

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// Names typed by buyers and sellers must never be able to inject HTML into the email
const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

// Only call this AFTER the order is paid: for pickup orders it includes the phone
// number for the estate gate.
export async function sendOrderConfirmation({ to, order }) {
  const formatPrice = (n) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n || 0)

  const ref = String(order._id).slice(-8).toUpperCase()
  const buyerName = order.shippingAddress?.fullName || order.guestInfo?.fullName || "Customer"
  const isPickup = order.shippingMethod === "pickup"
  const { pickupContactPhone } = withPickupContact(order)

  // Delivery money. Older orders have no deliveryFullFee, so they fall back to the fee paid.
  const feePaid = Number(order.shippingFee ?? 0)
  const fullFee = Number(order.deliveryFullFee ?? feePaid)
  const covered = Number(order.deliveryCovered ?? 0)
  const itemsTotal = Number(order.itemsTotal ?? (Number(order.totalAmount || 0) - feePaid))

  const itemRows = order.items.map(item => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eee">${esc(item.name)}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${esc(item.color || "-")} ${item.size ? `/ ${esc(item.size)}` : ""}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${formatPrice(item.price)}</td>
    </tr>
  `).join("")

  const totalsRow = (label, value, style = "") => `
    <tr>
      <td style="padding:4px 8px;text-align:right;${style}">${label}</td>
      <td style="padding:4px 8px;text-align:right;width:120px;${style}">${value}</td>
    </tr>`

  const totalsRows = [
    totalsRow("Items", formatPrice(itemsTotal)),
    isPickup
      ? totalsRow("Delivery", "No fee (pickup)")
      : totalsRow("Delivery", formatPrice(fullFee)),
    !isPickup && covered > 0 ? totalsRow("Malltiply covers", `-${formatPrice(covered)}`, "color:#005770") : "",
    totalsRow("Total", formatPrice(order.totalAmount), "font-size:16px;font-weight:bold"),
  ].join("")

  const pickupHtml = `
    <p style="margin:0;font-size:14px;color:#005770"><strong>Pickup: no delivery fee</strong></p>
    <p style="margin:8px 0 0;font-size:14px">Pickup point: ${esc(PICKUP_POINT.name)}, ${esc(PICKUP_POINT.area)}</p>
    <p style="margin:8px 0 0;font-size:14px">${
      pickupContactPhone
        ? `Call <strong>${esc(pickupContactPhone)}</strong> at the estate gate.`
        : "We will send you the number to call at the estate gate shortly."
    }</p>
    <p style="margin:8px 0 0;font-size:14px">At handover, give your order reference <strong>${ref}</strong> and your name, <strong>${esc(buyerName)}</strong>.</p>`

  const deliveryHtml = `<p style="margin:0;font-size:14px;color:#005770">🚚 Delivery within 24 hours across Abuja via Bolt</p>`

  const html = `
    <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;padding:24px">
      <h2 style="color:#005770">Order Confirmed ✅</h2>
      <p>Hi ${esc(buyerName)},</p>
      <p>Your order <strong>#${ref}</strong> has been confirmed and ${isPickup ? "is being prepared for pickup" : "is being processed"}.</p>

      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <thead>
          <tr style="background:#f8f9fa">
            <th style="padding:8px;text-align:left">Item</th>
            <th style="padding:8px;text-align:center">Variant</th>
            <th style="padding:8px;text-align:center">Qty</th>
            <th style="padding:8px;text-align:right">Price</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>

      <table style="width:100%;border-collapse:collapse;margin:0 0 16px">${totalsRows}</table>

      <div style="background:#f0f9ff;padding:16px;border-radius:8px;margin-top:16px">
        ${isPickup ? pickupHtml : deliveryHtml}
      </div>

      <p style="margin-top:24px;font-size:12px;color:#999">
        Questions? WhatsApp us at +2349065941258<br/>
        Malltiply - Your Abuja Fashion Marketplace
      </p>
    </div>
  `

  const deliveryText = isPickup
    ? [
        "Pickup: no delivery fee",
        `Pickup point: ${PICKUP_POINT.name}, ${PICKUP_POINT.area}`,
        pickupContactPhone
          ? `Call ${pickupContactPhone} at the estate gate.`
          : "We will send you the number to call at the estate gate shortly.",
        `At handover, give your order reference ${ref} and your name, ${buyerName}.`,
      ].join("\n")
    : "Delivery within 24 hours across Abuja via Bolt."

  const totalsText = [
    `Items: ${formatPrice(itemsTotal)}`,
    isPickup ? "Delivery: No fee (pickup)" : `Delivery: ${formatPrice(fullFee)}`,
    !isPickup && covered > 0 ? `Malltiply covers: -${formatPrice(covered)}` : null,
    `Total: ${formatPrice(order.totalAmount)}`,
  ].filter(Boolean).join("\n")

    await transporter.sendMail({
        from: `"Malltiply" <${process.env.EMAIL_USER}>`,
        to,
        subject: `Order Confirmed #${ref} - Malltiply`,
        html,
        text: `
Order Confirmed ✅

Hi ${buyerName},

Your order #${ref} has been confirmed and ${isPickup ? "is being prepared for pickup" : "is being processed"}.

Items:
${order.items.map(item => `• ${item.name} (${item.color || "N/A"} / ${item.size || "N/A"}) x${item.quantity} - ₦${item.price.toLocaleString()}`).join("\n")}

${totalsText}

${deliveryText}

Questions? WhatsApp us at +2349065941258
Malltiply - Your Abuja Fashion Marketplace
To ensure you receive order updates, add malltiplyng@gmail.com to your contacts.
        `.trim(),
    });
}