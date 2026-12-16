"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarCheck, CircleCheck, CircleX, FlaskConical, Home, ReceiptText } from "lucide-react";

const COPY = {
  success: {
    icon: CircleCheck,
    tone: "text-teal-600 bg-teal-500/10",
    title: "Payment successful",
    message:
      "Your appointment is confirmed. The doctor has your symptom notes, and your receipt is saved in your dashboard.",
  },
  fail: {
    icon: CircleX,
    tone: "text-red-500 bg-red-500/10",
    title: "Payment failed",
    message:
      "We could not complete your payment. Your appointment is still pending — you can retry payment from your dashboard before the slot is taken.",
  },
  cancel: {
    icon: CircleX,
    tone: "text-amber-500 bg-amber-500/10",
    title: "Payment cancelled",
    message:
      "You cancelled the payment, so the appointment is not confirmed yet. You can complete payment anytime from your dashboard.",
  },
};

function ResultContent({ outcome }) {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tran_id");
  const isDemo = searchParams.get("demo") === "1";
  const copy = COPY[outcome];
  const Icon = copy.icon;

  return (
    <div className="page-shell flex justify-center py-16">
      <div className="w-full max-w-lg rounded-3xl border border-base-300 bg-base-100 p-8 text-center shadow-sm">
        <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${copy.tone}`}>
          <Icon className="h-11 w-11" />
        </span>
        <h1 className="mt-6 text-3xl font-extrabold">{copy.title}</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-base-content/70">
          {copy.message}
        </p>

        {isDemo && outcome === "success" && (
          <p className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 rounded-2xl bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-700 dark:text-amber-300">
            <FlaskConical className="h-4 w-4 shrink-0" />
            This was a demo payment — no real money was charged.
          </p>
        )}

        {tranId && (
          <p className="mt-5 rounded-2xl bg-base-200/70 px-4 py-3 text-sm">
            <span className="font-semibold text-base-content/60">Transaction ID: </span>
            <span className="font-mono font-bold">{tranId}</span>
          </p>
        )}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard/patient" className="btn btn-primary rounded-2xl px-6">
            <CalendarCheck className="h-4.5 w-4.5" /> My Appointments
          </Link>
          <Link href="/dashboard/patient?tab=payments" className="btn btn-outline rounded-2xl px-6">
            <ReceiptText className="h-4.5 w-4.5" /> Payment History
          </Link>
          <Link href="/" className="btn btn-ghost rounded-2xl px-6">
            <Home className="h-4.5 w-4.5" /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResult({ outcome }) {
  return (
    <Suspense
      fallback={
        <div className="page-shell py-20 text-center">
          <span className="loading loading-spinner loading-lg text-teal-600" />
        </div>
      }
    >
      <ResultContent outcome={outcome} />
    </Suspense>
  );
}
