"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { recordPayment } from "@/lib/firebase";

export default function PaymentModal({ isOpen, onClose, amount, reqId, type, tutorName, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  if (!isOpen) return null;

  const handlePayment = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Create order
      const orderResponse = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok) throw new Error(orderData.error || "Failed to create order");

      // 2. Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_YourTestKeyHere",
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Tutor Nest JK",
        description: `Monthly Fee for ${tutorName}`,
        order_id: orderData.id,
        handler: async function (response) {
          try {
            // 3. Verify Payment
            const verifyResponse = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok) throw new Error(verifyData.error || "Payment verification failed");

            // 4. Record Payment in Firebase
            await recordPayment({
              type,
              refId: reqId,
              amount,
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
            });

            onSuccess();
          } catch (err) {
            console.error("Verification error:", err);
            setError(err.message || "Payment verification failed. Please contact support.");
          }
        },
        theme: {
          color: "#4f46e5", // primary color
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        setError(response.error.description || "Payment failed");
      });
      rzp.open();
    } catch (err) {
      console.error("Payment setup error:", err);
      setError(err.message || "Failed to initialize payment");
    }
    setLoading(false);
  };

  return createPortal(
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-in fade-in zoom-in duration-300">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Pay Monthly Fee</h3>
        <p className="text-gray-500 mb-6">
          You are about to pay the monthly fee of <strong className="text-gray-900">₹{amount}</strong> for your classes with {tutorName}.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-semibold rounded-xl border border-red-100">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {loading ? "Processing..." : `Pay ₹${amount}`}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="w-full py-3.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
