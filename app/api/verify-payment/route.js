import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "YourTestSecretHere";

    // Verify the payment signature
    const text = razorpay_order_id + "|" + razorpay_payment_id;
    const generated_signature = crypto
      .createHmac("sha256", KEY_SECRET)
      .update(text)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // Since Firebase Admin SDK is not set up in this Next.js app 
    // and `lib/firebase.js` is the client SDK, we return success here.
    // The client will then call `recordPayment` function from `lib/firebase.js`.
    // In a fully secure production environment, the DB update should happen securely via Firebase Admin SDK here.
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Payment verification failed:", error);
    return NextResponse.json(
      { error: "Failed to verify payment", details: error.message },
      { status: 500 }
    );
  }
}
