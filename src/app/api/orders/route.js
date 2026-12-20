import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/order";
import Product from "@/models/product";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { validateOrderItems, OrderValidationError } from "@/lib/orders/validateOrderItems";
import { computeDelivery } from "@/lib/utils/calculateDeliveryFee";
import { PICKUP_POINT } from "@/lib/data/pickupPoint";

// Unchanged from before (seller view). Still open: S2 in OPEN_ITEMS.
export async function GET() {
  try {
    await dbConnect();

    const cookieStore = await cookies();
    const token = cookieStore.get("sellerToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find seller products
    const products = await Product.find({ sellerId: decoded.id }).select("_id");
    const productIds = products.map(p => p._id);

    // Find orders containing seller products
    const orders = await Order.find({
      "items.productId": { $in: productIds },
    }).sort({ createdAt: -1 });

    return NextResponse.json(orders, { status: 200 });

  } catch (err) {
    console.error("Get Orders Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await dbConnect();

    const cookieStore = await cookies();
    const tokenValue = cookieStore.get("userToken")?.value;

    if (!tokenValue) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(tokenValue, process.env.JWT_SECRET);

    const data = await req.json();
    const { items, shippingAddress } = data;
    const isPickup = data.shippingMethod === "pickup";

    const validated = await validateOrderItems(items);

    if (isPickup && !validated.pickupAvailable) {
      throw new OrderValidationError(
        "Pickup is only for items we keep ourselves. Please choose delivery for this cart."
      );
    }

    // The server decides the delivery fee. Whatever the browser sent is ignored.
    const delivery = computeDelivery({
      originalsTotal: validated.originalsTotal,
      area: shippingAddress?.district,
      method: isPickup ? "pickup" : "delivery",
    });

    const order = await Order.create({
      userId: decoded.id,
      items: validated.normalizedItems,
      shippingMethod: isPickup ? "pickup" : "standard",
      shippingAddress,
      // The public pickup point only: estate and area. No street, no phone.
      ...(isPickup && {
        pickupAddress: { name: PICKUP_POINT.name, district: PICKUP_POINT.area, city: PICKUP_POINT.city },
      }),
      // ALWAYS pending here. Only the payment routes (verify and webhook) may mark
      // an order paid. This used to be taken from the browser.
      paymentStatus: "pending",
      itemsTotal: validated.itemsTotal,
      discountTotal: validated.discountTotal,
      shippingFee: delivery.fee,
      deliveryFullFee: delivery.fullFee,
      deliveryCovered: delivery.covered,
      totalAmount: validated.itemsTotal + delivery.fee,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error) {
    if (error?.name === "OrderValidationError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError") {
      return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
    }
    console.error("Order creation error:", error);
    return NextResponse.json({ error: "We could not create your order. Please try again." }, { status: 500 });
  }
}