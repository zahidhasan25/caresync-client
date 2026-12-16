import PaymentResult from "@/components/PaymentResult";

export const metadata = { title: "Payment cancel" };

export default function Page() {
  return <PaymentResult outcome="cancel" />;
}
