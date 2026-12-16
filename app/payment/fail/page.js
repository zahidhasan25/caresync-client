import PaymentResult from "@/components/PaymentResult";

export const metadata = { title: "Payment fail" };

export default function Page() {
  return <PaymentResult outcome="fail" />;
}
