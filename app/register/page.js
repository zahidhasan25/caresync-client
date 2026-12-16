"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, ImagePlus, LoaderCircle, Lock, Mail, Stethoscope, UserRound, X } from "lucide-react";
import { API_URL, dashboardPath, DEPARTMENTS } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/ui";

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient",
    image: "",
    department: "General Medicine",
    specialty: "",
    clinic: "",
    location: "Dhaka",
    fee: "",
    registrationNo: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(dashboardPath(user.role));
  }, [user, loading, router]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const passwordChecks = [
    { label: "At least 6 characters", ok: form.password.length >= 6 },
    { label: "One uppercase letter (A–Z)", ok: /[A-Z]/.test(form.password) },
    { label: "One lowercase letter (a–z)", ok: /[a-z]/.test(form.password) },
  ];
  const passwordValid = passwordChecks.every((check) => check.ok);

  const submit = async (e) => {
    e.preventDefault();
    if (!passwordValid) {
      toast.error("Password must be at least 6 characters with one uppercase and one lowercase letter.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        image: form.image.trim(),
      };
      if (form.role === "operator") {
        payload.department = form.department;
        payload.specialty = form.specialty.trim() || undefined;
        payload.clinic = form.clinic.trim() || undefined;
        payload.location = form.location;
        payload.fee = form.fee ? Number(form.fee) : undefined;
        payload.registrationNo = form.registrationNo.trim() || undefined;
      }
      const created = await register(payload);
      toast.success(
        created.role === "operator"
          ? "Registration successful. Your doctor profile is pending admin approval."
          : `Welcome to CareSync, ${created.name}!`
      );
      router.push(dashboardPath(created.role));
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell flex justify-center py-14">
      <div className="w-full max-w-lg rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 text-center text-2xl font-extrabold">Create your account</h1>
        <p className="mt-1 text-center text-sm text-base-content/65">
          Join as a patient to book specialists, or as a doctor to offer consultations.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-2" role="tablist" aria-label="Account type">
          {[
            { value: "patient", label: "I am a Patient", icon: UserRound },
            { value: "operator", label: "I am a Doctor", icon: Stethoscope },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={form.role === option.value}
              onClick={() => update("role", option.value)}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-extrabold transition ${
                form.role === option.value
                  ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-600/30"
                  : "border-base-300 hover:border-teal-500"
              }`}
            >
              <option.icon className="h-4.5 w-4.5" /> {option.label}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">Full name</span>
            <span className="input input-bordered flex items-center gap-2 rounded-2xl">
              <UserRound className="h-4 w-4 shrink-0 text-teal-600" />
              <input
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder={form.role === "operator" ? "Dr. Your Name" : "Your full name"}
                className="grow"
                autoComplete="name"
              />
            </span>
          </label>

          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">Email address</span>
            <span className="input input-bordered flex items-center gap-2 rounded-2xl">
              <Mail className="h-4 w-4 shrink-0 text-teal-600" />
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
                className="grow"
                autoComplete="email"
              />
            </span>
          </label>

          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">Password</span>
            <span className="input input-bordered flex items-center gap-2 rounded-2xl">
              <Lock className="h-4 w-4 shrink-0 text-teal-600" />
              <input
                required
                type="password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                placeholder="Create a password"
                className="grow"
                autoComplete="new-password"
              />
            </span>
            <span className="mt-2 space-y-1">
              {passwordChecks.map((check) => (
                <span
                  key={check.label}
                  className={`flex items-center gap-1.5 text-xs font-semibold ${
                    check.ok ? "text-teal-600" : "text-base-content/50"
                  }`}
                >
                  {check.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                  {check.label}
                </span>
              ))}
            </span>
          </label>

          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">
              Profile image URL <span className="font-medium text-base-content/50">(optional)</span>
            </span>
            <span className="input input-bordered flex items-center gap-2 rounded-2xl">
              <ImagePlus className="h-4 w-4 shrink-0 text-teal-600" />
              <input
                type="url"
                value={form.image}
                onChange={(e) => update("image", e.target.value)}
                placeholder="https://example.com/your-photo.jpg"
                className="grow"
              />
            </span>
          </label>

          {form.role === "operator" && (
            <fieldset className="space-y-4 rounded-2xl bg-base-200/70 p-4">
              <legend className="px-1 text-sm font-extrabold">Doctor profile</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Department</span>
                  <select
                    value={form.department}
                    onChange={(e) => update("department", e.target.value)}
                    className="select select-bordered rounded-2xl"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Specialty</span>
                  <input
                    value={form.specialty}
                    onChange={(e) => update("specialty", e.target.value)}
                    placeholder="e.g. Clinical Cardiologist"
                    className="input input-bordered rounded-2xl"
                  />
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Clinic / hospital</span>
                  <input
                    value={form.clinic}
                    onChange={(e) => update("clinic", e.target.value)}
                    placeholder="e.g. Square Hospital, Panthapath"
                    className="input input-bordered rounded-2xl"
                  />
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Consultation fee (৳)</span>
                  <input
                    type="number"
                    min="0"
                    value={form.fee}
                    onChange={(e) => update("fee", e.target.value)}
                    placeholder="e.g. 1000"
                    className="input input-bordered rounded-2xl"
                  />
                </label>
              </div>
              <label className="form-control">
                <span className="label-text mb-1.5 font-bold">Medical registration / licence no.</span>
                <input
                  value={form.registrationNo}
                  onChange={(e) => update("registrationNo", e.target.value)}
                  placeholder="e.g. BMDC-12345"
                  className="input input-bordered rounded-2xl"
                />
              </label>
              <p className="text-xs leading-relaxed text-base-content/60">
                Doctor accounts are reviewed by the CareSync admin. Your profile
                becomes public after approval and verification.
              </p>
            </fieldset>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary w-full rounded-2xl">
            {submitting && <LoaderCircle className="h-5 w-5 animate-spin" />}
            Register as {form.role === "operator" ? "Doctor" : "Patient"}
          </button>
        </form>

        <div className="divider text-xs font-semibold text-base-content/50">OR</div>
        <a href={`${API_URL}/api/auth/google`} className="btn btn-outline w-full rounded-2xl">
          Continue with Google
        </a>

        <p className="mt-6 text-center text-sm text-base-content/70">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-teal-700 hover:underline dark:text-teal-300">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
