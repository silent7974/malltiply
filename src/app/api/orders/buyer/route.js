import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/order";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { withPickupContact } from "@/lib/orders/withPickupContact";

export async function GET() {
  try {
    await dbConnect();

    const cookieStore = await cookies();
    const token = cookieStore.get("userToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Paid orders only, so withPickupContact never adds the phone to an unpaid order
    const orders = await Order.find({ 
      userId: decoded.id,
      paymentStatus: "paid" 
    })
      .sort({ createdAt: -1 });

    return NextResponse.json(orders.map(withPickupContact), { status: 200 });
  } catch (err) {
    console.error("Buyer Orders Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}