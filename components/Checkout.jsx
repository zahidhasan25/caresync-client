"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CreditCard, FlaskConical, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { apiFetch, formatDate, formatTime, taka } from "@/lib/api";

// Starts payment for an appointment. If Stripe/SSLCommerz is configured on the
// server we redirect to its hosted page; otherwise the server returns a
// demo payment and we show a clearly-labelled demo checkout modal.
export function useCheckout() {
  const router = useRouter();
  const [demoPayment, setDemoPayment] = useState(null);
  const [paying, setPaying] = useState(false);

  const busyRef = useRef(false);
  const startPayment = async (appointment) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setPaying(true);
    try {
      const res = await apiFetch("/api/payments/init", {
        body: { appointmentId: appointment._id },
      });
      if (res.alreadyPaid) {
        // Stripe already collected this payment; the server verified it
        // and confirmed the appointment. No second charge.
        toast.success(res.message || "Payment already completed. Appointment confirmed.");
        router.push(`/payment/success?tran_id=${res.transactionId}`);
        return;
      }
      if (res.paymentUrl) {
        toast.success(`Redirecting to secure ${res.gateway === "stripe" ? "Stripe" : "SSLCommerz"} payment…`);
        window.location.href = res.paymentUrl;
        return;
      }
      if (res.demo) {
        setDemoPayment({ ...res, appointment });
        return;
      }
      throw new Error("Payment could not be started. Please try again.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      busyRef.current = false;
      setPaying(false);
    }
  };

  const confirmDemo = async () => {
    if (!demoPayment || busyRef.current) return;
    busyRef.current = true;
    setPaying(true);
    try {
      const res = await apiFetch("/api/payments/demo/confirm", {
        body: { transactionId: demoPayment.transactionId },
      });
      toast.success(res.message || "Demo payment successful. Appointment confirmed.");
      setDemoPayment(null);
      router.push(`/payment/success?tran_id=${demoPayment.transactionId}&demo=1`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      busyRef.current = false;
      setPaying(false);
    }
  };

  const checkoutModal = demoPayment ? (
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Demo checkout">
      <div className="modal-box max-w-md rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-extrabold">
            <FlaskConical className="h-5 w-5 text-amber-500" /> Demo Checkout
          </h3>
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-sm"
            onClick={() => setDemoPayment(null)}
            aria-label="Close demo checkout"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 rounded-2xl bg-amber-500/10 p-3 text-sm font-medium text-amber-700 dark:text-amber-300">
          Payment gateway keys are not configured yet, so this is a{" "}
          <strong>demo payment</strong> — no real money will be charged. In
          production you would be redirected to the Stripe / SSLCommerz payment page.
        </p>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-base-content/60">Doctor</dt>
            <dd className="font-bold">{demoPayment.appointment.doctorName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-base-content/60">Appointment</dt>
            <dd className="font-bold">
              {formatDate(demoPayment.appointment.date)} ·{" "}
              {formatTime(demoPayment.appointment.startTime)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-base-content/60">Transaction ID</dt>
            <dd className="font-mono text-xs font-bold">{demoPayment.transactionId}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-base-300 pt-2">
            <dt className="font-bold">Total payable</dt>
            <dd className="text-lg font-extrabold text-teal-700 dark:text-teal-400">
              {taka(demoPayment.amount)}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={confirmDemo}
          disabled={paying}
          className="btn btn-primary mt-6 w-full rounded-2xl"
        >
          {paying ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <CreditCard className="h-5 w-5" />
          )}
          Pay {taka(demoPayment.amount)} (Demo)
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-base-content/60">
          <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
          Secure payment powered by Stripe / SSLCommerz in production
        </p>
      </div>
      <button
        type="button"
        className="modal-backdrop"
        onClick={() => setDemoPayment(null)}
        aria-label="Close"
      />
    </div>
  ) : null;

  return { startPayment, paying, checkoutModal };
}
