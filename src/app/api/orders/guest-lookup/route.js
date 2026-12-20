// /api/orders/guest-lookup/route.js
import { NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import Order from "@/models/order"
import { withPickupContact } from "@/lib/orders/withPickupContact"

export async function POST(req) {
  await dbConnect()
  const { orderIds } = await req.json()

  if (!orderIds?.length) return NextResponse.json([], { status: 200 })

  // Paid orders only, so withPickupContact never adds the phone to an unpaid order
  const orders = await Order.find({ 
    _id: { $in: orderIds },
    paymentStatus: "paid"
   }).sort({ createdAt: -1 })
  return NextResponse.json(orders.map(withPickupContact), { status: 200 })
}