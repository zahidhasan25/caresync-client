"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  Hospital,
  MapPin,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CardSkeleton, SectionHeading } from "@/components/ui";

const DEPT_ICONS = {
  Cardiology: HeartPulse,
  Neurology: Brain,
  Pediatrics: Baby,
  Dermatology: Sparkles,
  Orthopedics: Bone,
  "General Medicine": Stethoscope,
};

const CLINICS = [
  {
    name: "CareSync Heart Centre",
    area: "Dhanmondi, Dhaka",
    focus: "Cardiology, ECG, echocardiogram and cardiac rehabilitation",
  },
  {
    name: "CareSync Skin Clinic",
    area: "Gulshan, Dhaka",
    focus: "Dermatology, allergy testing and laser treatment",
  },
  {
    name: "CareSync Family Clinic",
    area: "Uttara, Dhaka",
    focus: "General medicine, diabetes care and annual health screening",
  },
  {
    name: "Partner Hospitals Network",
    area: "Chattogram · Rajshahi · Khulna · Sylhet · Barishal",
    focus: "Verified specialists at leading medical college hospitals nationwide",
  },
];

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState(null);

  useEffect(() => {
    apiFetch("/api/departments")
      .then((res) => setDepartments(res.data || []))
      .catch(() => setDepartments([]));
  }, []);

  return (
    <div className="page-shell py-12 lg:py-16">
      <SectionHeading
        eyebrow="Clinics & departments"
        title="Specialist departments on CareSync"
        subtitle="Every department is led by admin-verified doctors. Choose one to see specialists, fees and live appointment slots."
      />

      {departments === null ? (
        <CardSkeleton />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => {
            const Icon = DEPT_ICONS[dept.name] || Stethoscope;
            return (
              <article
                key={dept._id || dept.name}
                className="card-hover flex h-full flex-col rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm"
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/30">
                  <Icon className="h-7 w-7" />
                </span>
                <h2 className="mt-4 text-xl font-extrabold">{dept.name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-base-content/70">
                  {dept.description}
                </p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="badge badge-success font-bold">
                    {dept.doctorCount ?? 0} specialist{(dept.doctorCount ?? 0) === 1 ? "" : "s"}
                  </span>
                  <Link
                    href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                    className="btn btn-primary btn-sm rounded-xl"
                  >
                    View doctors <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="mt-20">
        <SectionHeading
          eyebrow="Partner clinics"
          title="Where our specialists practise"
          subtitle="In-person chambers at CareSync clinics and partner hospitals, plus online video consultations from anywhere in Bangladesh."
        />
        <div className="grid gap-6 sm:grid-cols-2">
          {CLINICS.map((clinic) => (
            <article key={clinic.name} className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-extrabold">
                <Hospital className="h-5 w-5 text-teal-600" /> {clinic.name}
              </h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
                <MapPin className="h-4 w-4" /> {clinic.area}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-base-content/70">{clinic.focus}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
