import PaymentResult from "@/components/PaymentResult";

export const metadata = { title: "Payment success" };

export default function Page() {
  return <PaymentResult outcome="success" />;
}
