import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  FileText,
  ShieldCheck,
  Sparkles,
  UserRoundSearch,
  Video,
} from "lucide-react";
import { SectionHeading } from "@/components/ui";

export const metadata = { title: "How It Works" };

const STEPS = [
  {
    icon: UserRoundSearch,
    title: "1. Find your specialist",
    text: "Search by doctor name, department, city or consultation fee. Every profile shows degrees, experience, clinic, patient rating and a verification badge so you can choose with confidence. Not sure which department fits your symptoms? Ask the AI Health Assistant first.",
  },
  {
    icon: CalendarCheck,
    title: "2. Pick a guaranteed slot",
    text: "Doctors publish real consultation slots with date, time, fee and mode (in-person or online). When you book, the system checks that nobody else has already confirmed that exact slot — double-booking is prevented automatically.",
  },
  {
    icon: CreditCard,
    title: "3. Pay securely online",
    text: "Confirm your appointment through SSLCommerz, Bangladesh's trusted payment gateway — cards and mobile banking supported. Your transaction, booking reference and payment status are saved instantly and a receipt appears in your dashboard.",
  },
  {
    icon: Video,
    title: "4. Attend your consultation",
    text: "Visit the clinic chamber or join the online video consultation at your booked time. Your symptom notes are already with the doctor, so no time is wasted explaining from the beginning.",
  },
  {
    icon: FileText,
    title: "5. Prescription & follow-up",
    text: "After the visit, the doctor writes your digital prescription and consultation notes directly into CareSync. Download your PDF invoice anytime and book follow-ups in one click.",
  },
];

const ASSURANCES = [
  {
    icon: BadgeCheck,
    title: "Admin-verified doctors",
    text: "Every specialist is reviewed and approved by the CareSync admin team before appearing in search results.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent fees",
    text: "The fee you see on the doctor's profile is the fee you pay. No hidden chamber charges.",
  },
  {
    icon: Sparkles,
    title: "AI-guided triage",
    text: "Describe symptoms in plain language and get an instant department recommendation with matching doctors.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="page-shell py-12 lg:py-16">
      <SectionHeading
        eyebrow="How it works"
        title="From symptoms to specialist in minutes"
        subtitle="CareSync replaces hospital queues and uncertain serial numbers with guaranteed slots and secure online payment."
      />

      <ol className="mx-auto max-w-3xl space-y-5">
        {STEPS.map((step) => (
          <li
            key={step.title}
            className="flex gap-5 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm"
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/30">
              <step.icon className="h-7 w-7" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">{step.title}</h2>
              <p className="mt-1.5 leading-relaxed text-base-content/70">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {ASSURANCES.map((item) => (
          <article key={item.title} className="rounded-3xl bg-base-200/70 p-6">
            <item.icon className="h-8 w-8 text-teal-600" />
            <h3 className="mt-3 font-extrabold">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-base-content/70">{item.text}</p>
          </article>
        ))}
      </div>

      <div className="mt-14 text-center">
        <Link href="/doctors" className="btn btn-primary btn-lg rounded-2xl px-8">
          Find your specialist <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}
