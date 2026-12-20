import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { validateOrderItems, OrderValidationError } from "@/lib/orders/validateOrderItems";
import { computeDelivery } from "@/lib/utils/calculateDeliveryFee";

// Checkout and the cart ask "what will this cost?" before any order exists. The
// answer comes from the same code the order routes use, so the number the buyer
// sees is the number they are charged.
export async function POST(req) {
  try {
    await dbConnect();
    const { items, area, method } = await req.json();
    const isPickup = method === "pickup";

    const validated = await validateOrderItems(items);
    if (isPickup && !validated.pickupAvailable) {
      throw new OrderValidationError(
        "Pickup is only for items we keep ourselves. Please choose delivery for this cart."
      );
    }

    const delivery = computeDelivery({
      originalsTotal: validated.originalsTotal,
      area,
      method: isPickup ? "pickup" : "delivery",
    });

    return NextResponse.json({
      method: isPickup ? "pickup" : "delivery",
      itemsTotal: validated.itemsTotal,
      originalsTotal: validated.originalsTotal,
      pickupAvailable: validated.pickupAvailable,
      fee: delivery.fee,
      fullFee: delivery.fullFee,
      covered: delivery.covered,
      free: delivery.free,
      reason: delivery.reason,
      total: validated.itemsTotal + delivery.fee,
    });
  } catch (err) {
    if (err?.name === "OrderValidationError") {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Delivery quote error:", err);
    return NextResponse.json(
      { error: "We could not work out your delivery fee. Please try again." },
      { status: 500 }
    );
  }
}