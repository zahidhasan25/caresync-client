import Link from "next/link";
import { ArrowRight, Eye, HeartHandshake, Hospital, ShieldCheck, Target } from "lucide-react";
import { SectionHeading } from "@/components/ui";

export const metadata = { title: "About Us" };

const TEAM = [
  {
    name: "Dr. Ariful Islam",
    role: "Chief Medical Advisor, Cardiology",
    image: "https://i.pravatar.cc/300?img=12",
    bio: "14 years in interventional cardiology; leads CareSync's doctor verification standards.",
  },
  {
    name: "Dr. Mahmudul Hasan",
    role: "Head of Pediatrics",
    image: "https://i.pravatar.cc/300?img=59",
    bio: "Child specialist focused on newborn care, vaccination and family health education.",
  },
  {
    name: "Dr. Anika Tabassum",
    role: "Head of Internal Medicine",
    image: "https://i.pravatar.cc/300?img=26",
    bio: "Diabetes and preventive-care specialist designing CareSync's annual screening programmes.",
  },
  {
    name: "Dr. Tanvir Ahmed",
    role: "Head of Neurology",
    image: "https://i.pravatar.cc/300?img=13",
    bio: "Stroke and epilepsy specialist building rapid-referral pathways for neurological emergencies.",
  },
];

const STANDARDS = [
  "BMDC registration verified for every doctor before approval",
  "Transparent consultation fees — the price shown is the price paid",
  "Guaranteed slots with automatic double-booking prevention",
  "Digital prescriptions and downloadable payment receipts",
  "Patient data protected with role-based access control",
  "AI triage always paired with a professional-advice disclaimer",
];

export default function AboutPage() {
  return (
    <div className="page-shell py-12 lg:py-16">
      <SectionHeading
        eyebrow="About CareSync"
        title="Specialist care without the queue"
        subtitle="We built CareSync because finding a verified specialist in Bangladesh should not depend on who you know or how long you can wait outside a chamber."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <article className="rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
          <Eye className="h-9 w-9 text-teal-600" />
          <h2 className="mt-4 text-xl font-extrabold">Our vision</h2>
          <p className="mt-2 leading-relaxed text-base-content/70">
            A Bangladesh where every patient — in Dhaka or in a remote upazila —
            can reach a verified specialist within a day, with a guaranteed
            appointment time and a fair, transparent fee.
          </p>
        </article>
        <article className="rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
          <Target className="h-9 w-9 text-teal-600" />
          <h2 className="mt-4 text-xl font-extrabold">Our mission</h2>
          <p className="mt-2 leading-relaxed text-base-content/70">
            Connect patients, specialists and clinics in one trusted platform:
            structured schedules, secure SSLCommerz payments, organised patient
            history and intelligent AI triage that sends you to the right
            department the first time.
          </p>
        </article>
      </div>

      <section className="mt-20">
        <SectionHeading
          eyebrow="Healthcare advisory team"
          title="Doctors who set our clinical standards"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((member) => (
            <article key={member.name} className="card-hover rounded-3xl border border-base-300 bg-base-100 p-6 text-center shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={member.image} alt={member.name} className="mx-auto h-24 w-24 rounded-3xl object-cover" />
              <h3 className="mt-4 font-extrabold">{member.name}</h3>
              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">{member.role}</p>
              <p className="mt-2 text-sm leading-relaxed text-base-content/70">{member.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-6 lg:grid-cols-2">
        <article className="rounded-3xl bg-[#0b2a45] p-8 text-white">
          <Hospital className="h-9 w-9 text-teal-300" />
          <h2 className="mt-4 text-xl font-extrabold">Partner medical centres</h2>
          <p className="mt-2 leading-relaxed text-slate-300">
            CareSync specialists practise at our Dhanmondi, Gulshan and Uttara
            clinics and at partner hospitals including medical college hospitals
            in Chattogram, Rajshahi, Khulna, Sylhet and Barishal. Online video
            consultations are available from all 64 districts.
          </p>
          <Link href="/departments" className="btn mt-6 rounded-xl border-0 bg-teal-500 font-bold text-white hover:bg-teal-400">
            Explore clinics & departments <ArrowRight className="h-4 w-4" />
          </Link>
        </article>
        <article className="rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
          <ShieldCheck className="h-9 w-9 text-teal-600" />
          <h2 className="mt-4 text-xl font-extrabold">Core clinical standards</h2>
          <ul className="mt-3 space-y-2.5">
            {STANDARDS.map((standard) => (
              <li key={standard} className="flex gap-2.5 text-sm leading-relaxed text-base-content/75">
                <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                {standard}
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}
