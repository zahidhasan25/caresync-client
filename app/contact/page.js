"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldAlert,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { SectionHeading } from "@/components/ui";

export default function ContactPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email }));
    }
  }, [user]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiFetch("/api/contact", { body: form });
      toast.success(res.message || "Support ticket submitted. Our team will reply by email soon.");
      setForm({ name: user?.name || "", email: user?.email || "", subject: "", message: "" });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-shell py-12 lg:py-16">
      <SectionHeading
        eyebrow="Contact us"
        title="We are here to help"
        subtitle="Questions about booking, payment or your appointment? Send a support ticket and our team will reply by email."
      />

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <article className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-extrabold">
              <Phone className="h-5 w-5 text-teal-600" /> Support hotlines
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-base-content/75">
              <li><strong className="text-base-content">CareSync hotline:</strong> 16247 (8 AM – 10 PM, every day)</li>
              <li><strong className="text-base-content">Appointment help:</strong> +880 1700-000000</li>
              <li><strong className="text-base-content">Doctor onboarding:</strong> +880 1800-000000</li>
            </ul>
          </article>

          <article className="rounded-3xl bg-red-500/10 p-6 ring-1 ring-red-500/25">
            <h2 className="flex items-center gap-2 font-extrabold text-red-600 dark:text-red-400">
              <ShieldAlert className="h-5 w-5" /> Emergency helpline
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-base-content/75">
              For life-threatening emergencies call <strong>999</strong> (national
              emergency service) or go to the nearest hospital emergency
              department immediately. CareSync is not an emergency service.
            </p>
          </article>

          <article className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-extrabold">
              <MapPin className="h-5 w-5 text-teal-600" /> Head office
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-base-content/75">
              CareSync Tower, Road 27, Dhanmondi,
              <br />
              Dhaka 1209, Bangladesh
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-base-content/75">
              <Mail className="h-4 w-4 text-teal-600" /> support@caresync.com.bd
            </p>
            <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-base-300">
              <iframe
                title="CareSync head office location in Dhanmondi, Dhaka"
                src="https://www.google.com/maps?q=Dhanmondi%2027%2C%20Dhaka%2C%20Bangladesh&output=embed"
                className="h-56 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Dhanmondi+27%2C+Dhaka%2C+Bangladesh"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost btn-sm mt-2 rounded-xl font-bold text-teal-700 dark:text-teal-300"
            >
              Open in Google Maps
            </a>
          </article>
        </div>

        <form
          onSubmit={submit}
          className="h-fit rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-8 lg:col-span-3"
        >
          <h2 className="text-xl font-extrabold">Submit a support ticket</h2>
          <p className="mt-1 text-sm text-base-content/65">
            Average first reply time: within one working day.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1.5 font-bold">Your name</span>
              <input
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="e.g. Rahim Uddin"
                className="input input-bordered rounded-2xl"
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-1.5 font-bold">Email address</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
                className="input input-bordered rounded-2xl"
              />
            </label>
          </div>
          <label className="form-control mt-4">
            <span className="label-text mb-1.5 font-bold">Subject</span>
            <input
              required
              value={form.subject}
              onChange={(e) => update("subject", e.target.value)}
              placeholder="e.g. Payment completed but appointment still pending"
              className="input input-bordered rounded-2xl"
            />
          </label>
          <label className="form-control mt-4">
            <span className="label-text mb-1.5 font-bold">Message</span>
            <textarea
              required
              rows={6}
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Describe your issue with booking reference or transaction ID if you have one…"
              className="textarea textarea-bordered rounded-2xl"
            />
          </label>
          <button type="submit" disabled={sending} className="btn btn-primary mt-6 w-full rounded-2xl sm:w-auto sm:px-8">
            {sending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            Send support ticket
          </button>
        </form>
      </div>
    </div>
  );
}
