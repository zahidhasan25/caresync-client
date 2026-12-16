"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  HeartPulse,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  UserRoundSearch,
  Video,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CardSkeleton, DoctorCard, EmptyState, SectionHeading } from "@/components/ui";

const DEPT_ICONS = {
  Cardiology: HeartPulse,
  Neurology: Brain,
  Pediatrics: Baby,
  Dermatology: Sparkles,
  Orthopedics: Bone,
  "General Medicine": Stethoscope,
};

const TESTIMONIALS = [
  {
    name: "Fatema Begum",
    area: "Mirpur, Dhaka",
    text: "I booked a cardiologist for my father at 9 PM and got a confirmed slot for the next morning. No queue, no confusion — the payment receipt came instantly.",
    rating: 5,
  },
  {
    name: "Jamal Hossain",
    area: "Chattogram",
    text: "The AI assistant pointed me to a neurologist for my migraine instead of guessing. The doctor saw my symptom notes before the video consultation even started.",
    rating: 5,
  },
  {
    name: "Mitu Rani Das",
    area: "Khulna",
    text: "As a new mother, booking a child specialist from home is a blessing. Vaccination reminders and digital prescriptions are saved in my dashboard.",
    rating: 5,
  },
  {
    name: "Arif Chowdhury",
    area: "Uttara, Dhaka",
    text: "Transparent fees, verified doctors and slots that are actually guaranteed. CareSync has become our family's first stop for any specialist visit.",
    rating: 4,
  },
];

function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (city.trim()) params.set("location", city.trim());
    router.push(`/doctors${params.toString() ? `?${params}` : ""}`);
  };

  return (
    <section className="hero-gradient relative overflow-hidden text-white">
      <div className="page-shell grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/25">
            <ShieldCheck className="h-4 w-4 text-teal-300" />
            Verified specialists across Bangladesh
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Your specialist doctor,{" "}
            <span className="bg-gradient-to-r from-teal-300 to-emerald-300 bg-clip-text text-transparent">
              one booking away
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-200">
            Search verified doctors by department, city or fee, pick a guaranteed
            consultation slot, pay securely online — in-person or by video call.
          </p>

          <form
            onSubmit={submit}
            className="mt-8 flex flex-col gap-2 rounded-3xl bg-white p-2 shadow-2xl sm:flex-row"
          >
            <label className="flex flex-1 items-center gap-2 rounded-2xl px-3 py-2 text-slate-700">
              <Search className="h-5 w-5 shrink-0 text-teal-600" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Doctor, specialty or department…"
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-slate-400"
                aria-label="Search by doctor, specialty or department"
              />
            </label>
            <label className="flex items-center gap-2 rounded-2xl px-3 py-2 text-slate-700 sm:w-44">
              <MapPin className="h-5 w-5 shrink-0 text-teal-600" />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-slate-400"
                aria-label="Search by city"
              />
            </label>
            <button type="submit" className="btn btn-primary rounded-2xl px-6">
              Find Doctor
            </button>
          </form>

          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <span className="text-slate-300">Popular:</span>
            {["Cardiology", "Pediatrics", "Dermatology"].map((dept) => (
              <Link
                key={dept}
                href={`/doctors?department=${dept}`}
                className="rounded-full bg-white/10 px-3 py-1 font-semibold ring-1 ring-white/25 transition hover:bg-teal-500"
              >
                {dept}
              </Link>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative hidden lg:block"
          aria-hidden="true"
        >
          <div className="animate-floaty rounded-[2rem] bg-white/10 p-6 ring-1 ring-white/25 backdrop-blur">
            <div className="rounded-3xl bg-white p-6 text-slate-800 shadow-2xl">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://i.pravatar.cc/300?img=12"
                  alt=""
                  className="h-16 w-16 rounded-2xl object-cover"
                />
                <div>
                  <p className="font-extrabold">Dr. Ariful Islam</p>
                  <p className="text-sm text-teal-700">Interventional Cardiologist</p>
                  <p className="mt-1 flex items-center gap-1 text-sm font-semibold">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> 4.9 (342 reviews)
                  </p>
                </div>
                <span className="badge badge-success ml-auto font-bold">Verified</span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-sm font-semibold">
                {["10:00 AM", "11:00 AM", "4:00 PM"].map((time, i) => (
                  <span
                    key={time}
                    className={`rounded-xl px-2 py-2.5 ${i === 1 ? "bg-teal-600 text-white" : "bg-teal-50 text-teal-800"}`}
                  >
                    {time}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Video className="h-4 w-4 text-teal-600" /> Online consultation
                </span>
                <span className="font-extrabold text-teal-700">৳1,200</span>
              </div>
            </div>
          </div>
          <div className="animate-pulse-ring absolute -bottom-5 left-8 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-800 shadow-xl">
            <CalendarCheck className="h-6 w-6 text-teal-600" />
            <div className="leading-tight">
              <p className="text-sm font-extrabold">Slot confirmed</p>
              <p className="text-xs text-slate-500">Payment verified · Receipt sent</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FeaturedSpecialists() {
  const [doctors, setDoctors] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/doctors/featured?limit=6")
      .then((res) => setDoctors(res.data || []))
      .catch((err) => {
        setError(err.message);
        setDoctors([]);
      });
  }, []);

  return (
    <section className="page-shell py-16 lg:py-20">
      <SectionHeading
        eyebrow="Top rated & verified"
        title="Featured Medical Specialists"
        subtitle="Hand-picked, admin-verified specialists with the highest patient ratings on CareSync."
      />
      {doctors === null ? (
        <CardSkeleton />
      ) : doctors.length === 0 ? (
        <EmptyState
          title="Specialists are loading from the server"
          message={error || "No featured specialists are available right now. Please try again shortly."}
          action={<Link href="/doctors" className="btn btn-primary rounded-xl">Browse all doctors</Link>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      )}
      <div className="mt-10 text-center">
        <Link href="/doctors" className="btn btn-outline btn-primary rounded-xl px-6">
          View all specialists <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

function Departments() {
  const [departments, setDepartments] = useState(null);

  useEffect(() => {
    apiFetch("/api/departments")
      .then((res) => setDepartments(res.data || []))
      .catch(() => setDepartments([]));
  }, []);

  return (
    <section className="bg-base-200/60 py-16 lg:py-20">
      <div className="page-shell">
        <SectionHeading
          eyebrow="Browse by department"
          title="Care for every specialty"
          subtitle="From heart care to child health — choose a department and see available specialists instantly."
        />
        {departments === null ? (
          <CardSkeleton count={6} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => {
              const Icon = DEPT_ICONS[dept.name] || Stethoscope;
              return (
                <Link
                  key={dept._id || dept.name}
                  href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                  className="card-hover group rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-teal-500/15 to-emerald-500/15 text-teal-700 transition group-hover:from-teal-500 group-hover:to-emerald-600 group-hover:text-white dark:text-teal-300">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold">{dept.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-base-content/70">
                    {dept.description}
                  </p>
                  <p className="mt-4 flex items-center gap-1 text-sm font-bold text-teal-700 dark:text-teal-400">
                    {dept.doctorCount ?? 0} specialist{(dept.doctorCount ?? 0) === 1 ? "" : "s"} available
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: UserRoundSearch,
    title: "Find your doctor",
    text: "Search verified specialists by department, city, fee and patient rating.",
  },
  {
    icon: CalendarCheck,
    title: "Pick a slot",
    text: "Choose a real, guaranteed time slot — double-booking is prevented by the system.",
  },
  {
    icon: CreditCard,
    title: "Pay instantly",
    text: "Confirm with secure SSLCommerz payment and get a digital receipt.",
  },
  {
    icon: Video,
    title: "Get consultation",
    text: "Visit in person or join by video. Prescriptions stay saved in your dashboard.",
  },
];

function HowItWorks() {
  return (
    <section className="page-shell py-16 lg:py-20">
      <SectionHeading
        eyebrow="Simple & transparent"
        title="How CareSync Works"
        subtitle="Four steps from symptoms to specialist care — no hospital queues, no hidden charges."
      />
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <span className="absolute right-5 top-4 text-5xl font-extrabold text-teal-500/15">
              {i + 1}
            </span>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-600/30">
              <step.icon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-extrabold">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-base-content/70">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 text-center">
        <Link href="/how-it-works" className="btn btn-ghost rounded-xl font-bold text-teal-700 dark:text-teal-300">
          Learn more about the process <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

function TrustAndTestimonials() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % TESTIMONIALS.length),
      6000
    );
    return () => clearInterval(timer);
  }, []);
  const current = TESTIMONIALS[index];

  return (
    <section className="bg-[#0b2a45] py-16 text-white lg:py-20">
      <div className="page-shell">
        <div className="grid gap-8 text-center sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["10,000+", "Consultations completed"],
            ["98.4%", "Patient satisfaction"],
            ["500+", "Verified specialists"],
            ["64", "Districts served online"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="text-4xl font-extrabold text-teal-300">{value}</p>
              <p className="mt-1 text-sm font-medium text-slate-300">{label}</p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-14 max-w-3xl text-center">
          <Quote className="mx-auto h-8 w-8 text-teal-400" />
          <motion.blockquote
            key={index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-4"
          >
            <p className="text-xl font-medium leading-relaxed">“{current.text}”</p>
            <footer className="mt-5">
              <p className="font-extrabold">{current.name}</p>
              <p className="text-sm text-slate-300">{current.area}</p>
              <p className="mt-2 flex justify-center gap-0.5" aria-label={`${current.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < current.rating ? "fill-amber-400 text-amber-400" : "text-slate-500"}`}
                  />
                ))}
              </p>
            </footer>
          </motion.blockquote>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous testimonial"
              className="btn btn-circle btn-sm border-white/25 bg-white/10 text-white hover:bg-teal-500"
              onClick={() => setIndex((index - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show testimonial ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-teal-400" : "w-2.5 bg-white/30"}`}
              />
            ))}
            <button
              type="button"
              aria-label="Next testimonial"
              className="btn btn-circle btn-sm border-white/25 bg-white/10 text-white hover:bg-teal-500"
              onClick={() => setIndex((index + 1) % TESTIMONIALS.length)}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function AiBanner() {
  return (
    <section className="page-shell py-16 lg:py-20">
      <div className="hero-gradient overflow-hidden rounded-[2rem] px-6 py-12 text-center text-white sm:px-12">
        <Sparkles className="mx-auto h-10 w-10 text-teal-300" />
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Not sure which specialist you need?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-200">
          Describe your symptoms to the CareSync AI Health Assistant and get an
          instant department recommendation with matching specialists.
        </p>
        <Link href="/ai-assistant" className="btn btn-lg mt-7 rounded-2xl border-0 bg-white font-bold text-teal-800 hover:bg-teal-50">
          Ask the AI Health Assistant <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedSpecialists />
      <Departments />
      <HowItWorks />
      <TrustAndTestimonials />
      <AiBanner />
    </>
  );
}
