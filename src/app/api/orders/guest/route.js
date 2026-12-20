// /api/orders/guest/route.js
import { NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import Order from "@/models/order"
import { validateOrderItems, OrderValidationError } from "@/lib/orders/validateOrderItems"
import { validateDeliveryDetails } from "@/lib/utils/validators"
import { computeDelivery } from "@/lib/utils/calculateDeliveryFee"
import { PICKUP_POINT } from "@/lib/data/pickupPoint"

export async function POST(req) {
  try {
    await dbConnect()
    const body = await req.json()
    const { guestInfo, items } = body
    const isPickup = body.shippingMethod === "pickup"

    // Server-side check: never trust that the browser validated anything.
    // A pickup order does not need a street or an area.
    const check = validateDeliveryDetails(
      {
        fullName: guestInfo?.fullName,
        phone: guestInfo?.phone,
        email: guestInfo?.email,
        street: guestInfo?.address?.street,
        district: guestInfo?.address?.district,
      },
      { requireEmail: true, requireAddress: !isPickup }
    )

    if (!check.ok) {
      return NextResponse.json(
        { error: Object.values(check.errors)[0], fields: check.errors },
        { status: 400 }
      )
    }

    const c = check.cleaned
    const cleanGuestInfo = {
      fullName: c.fullName,
      phone: c.phone,
      email: c.email,
      address: { city: "Abuja", street: c.street, district: c.district },
    }

    const validated = await validateOrderItems(items)

    if (isPickup && !validated.pickupAvailable) {
      throw new OrderValidationError(
        "Pickup is only for items we keep ourselves. Please choose delivery for this cart."
      )
    }

    // The server decides the delivery fee. Whatever the browser sent is ignored.
    const delivery = computeDelivery({
      originalsTotal: validated.originalsTotal,
      area: c.district,
      method: isPickup ? "pickup" : "delivery",
    })

    const order = new Order({
      userId: null,
      guestInfo: cleanGuestInfo,
      items: validated.normalizedItems,
      shippingMethod: isPickup ? "pickup" : "standard",
      shippingAddress: isPickup
        ? { fullName: c.fullName, phone: c.phone, city: "Abuja" }
        : { fullName: c.fullName, phone: c.phone, city: "Abuja", street: c.street, district: c.district },
      // The public pickup point only: estate and area. No street, no phone.
      ...(isPickup && {
        pickupAddress: { name: PICKUP_POINT.name, district: PICKUP_POINT.area, city: PICKUP_POINT.city },
      }),
      paymentStatus: "pending",
      itemsTotal: validated.itemsTotal,
      discountTotal: validated.discountTotal,
      shippingFee: delivery.fee,
      deliveryFullFee: delivery.fullFee,
      deliveryCovered: delivery.covered,
      totalAmount: validated.itemsTotal + delivery.fee,
      orderStatus: "pending",
    })

    await order.save()
    return NextResponse.json({ success: true, order })
  } catch (err) {
    if (err?.name === "OrderValidationError") {
      return NextResponse.json({ error: err.message }, { status: 400 })
    }
    console.error("Guest order error:", err)
    return NextResponse.json(
      { error: "We could not create your order. Please try again." },
      { status: 500 }
    )
  }
}