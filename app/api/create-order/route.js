import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { amount } = await request.json();

    if (!amount) {
      return NextResponse.json({ error: "Amount is required" }, { status: 400 });
    }

    // You should store these in your .env.local file
    // For now using standard Razorpay Test Keys structure, user needs to swap these
    const KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_test_YourTestKeyHere";
    const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "YourTestSecretHere";

    const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64");

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amount * 100, // Razorpay requires amount in paise
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.description || "Failed to create order");
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Order creation failed:", error);
    return NextResponse.json(
      { error: "Failed to create order", details: error.message },
      { status: 500 }
    );
  }
}
