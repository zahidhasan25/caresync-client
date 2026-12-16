"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  CalendarDays,
  Clock,
  GraduationCap,
  Heart,
  Hospital,
  LoaderCircle,
  MapPin,
  Star,
  Video,
} from "lucide-react";
import { apiFetch, formatDate, formatTime, initials, taka } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { useCheckout } from "@/components/Checkout";
import { EmptyState, SafeImage } from "@/components/ui";

export default function DoctorDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const { startPayment, paying, checkoutModal } = useCheckout();

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [symptoms, setSymptoms] = useState("");
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [doctorRes, slotsRes] = await Promise.all([
          apiFetch(`/api/doctors/${id}`),
          apiFetch(`/api/slots/doctor/${id}`),
        ]);
        setDoctor(doctorRes.data);
        const today = new Date().toLocaleDateString("en-CA");
        const upcoming = (slotsRes.data || []).filter(
          (slot) => slot.status !== "booked" && slot.date >= today
        );
        setSlots(upcoming);
        if (upcoming.length) setSelectedDate(upcoming[0].date);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const dates = useMemo(
    () => [...new Set(slots.map((slot) => slot.date))].sort(),
    [slots]
  );
  const daySlots = slots.filter((slot) => slot.date === selectedDate);
  const saved = doctor && wishlistIds.includes(doctor._id);

  const book = async () => {
    if (!selectedSlot) {
      toast.error("Please select a consultation slot first.");
      return;
    }
    if (!user) {
      toast.error("Please log in as a patient to book this appointment.");
      router.push(`/login?next=${encodeURIComponent(`/doctors/${id}`)}`);
      return;
    }
    if (user.role !== "patient") {
      toast.error("Only patient accounts can book appointments. Please use a patient account.");
      return;
    }
    setBooking(true);
    try {
      const res = await apiFetch("/api/appointments", {
        body: { slotId: selectedSlot._id, symptoms: symptoms.trim() },
      });
      toast.success(res.message || "Appointment booked. Please complete payment to confirm.");
      await startPayment(res.data);
    } catch (err) {
      toast.error(err.message);
      // The slot may have just been taken: refresh availability.
      try {
        const slotsRes = await apiFetch(`/api/slots/doctor/${id}`);
        const today = new Date().toLocaleDateString("en-CA");
        setSlots((slotsRes.data || []).filter((slot) => slot.status !== "booked" && slot.date >= today));
        setSelectedSlot(null);
      } catch { /* keep current list */ }
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="page-shell py-16">
        <div className="skeleton h-48 w-full rounded-3xl" />
        <div className="skeleton mt-6 h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="page-shell py-16">
        <EmptyState
          title="Doctor not found"
          message={error || "This specialist profile is not available. They may still be waiting for admin verification."}
          action={<Link href="/doctors" className="btn btn-primary rounded-xl">Browse specialists</Link>}
        />
      </div>
    );
  }

  return (
    <div className="page-shell py-12 lg:py-16">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <section className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row">
              {doctor.image ? (
                <SafeImage src={doctor.image} alt={doctor.name} className="h-28 w-28 shrink-0 rounded-3xl object-cover" />
              ) : (
                <span className="grid h-28 w-28 place-items-center rounded-3xl bg-teal-500/10 text-3xl font-extrabold text-teal-700">
                  {initials(doctor.name)}
                </span>
              )}
              <div className="flex-1">
                <h1 className="flex flex-wrap items-center gap-2 text-3xl font-extrabold tracking-tight">
                  {doctor.name}
                  {doctor.verified && (
                    <span className="badge badge-success gap-1 font-bold">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  )}
                </h1>
                <p className="mt-1 text-lg font-semibold text-teal-700 dark:text-teal-400">
                  {doctor.specialty}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {doctor.rating ? Number(doctor.rating).toFixed(1) : "New doctor"}
                  <span className="font-medium text-base-content/60">
                    ({doctor.reviews || 0} patient reviews) · {doctor.experienceYears}+ years experience
                  </span>
                </p>
                <div className="mt-4 grid gap-2 text-sm text-base-content/75 sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 shrink-0 text-teal-600" /> {doctor.degree}
                  </p>
                  <p className="flex items-center gap-2">
                    <Hospital className="h-4 w-4 shrink-0 text-teal-600" /> {doctor.clinic}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-teal-600" /> {doctor.location}, Bangladesh
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-teal-600" />
                    {doctor.department} department
                  </p>
                  {doctor.registrationNo && (
                    <p className="flex items-center gap-2">
                      <BadgeCheck className="h-4 w-4 shrink-0 text-teal-600" />
                      Registration no. {doctor.registrationNo}
                    </p>
                  )}
                </div>
              </div>
              {(!user || user.role === "patient") && (
                <button
                  type="button"
                  onClick={() => toggleWishlist(doctor)}
                  className={`btn btn-sm shrink-0 rounded-xl ${saved ? "btn-error text-white" : "btn-outline"}`}
                >
                  <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                  {saved ? "Saved" : "Save"}
                </button>
              )}
            </div>

            <h2 className="mt-8 text-lg font-extrabold">About {doctor.name}</h2>
            <p className="mt-2 leading-relaxed text-base-content/75">{doctor.bio}</p>
            {doctor.availableDays?.length > 0 && (
              <div className="mt-5">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-base-content/60">
                  Chamber days
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {doctor.availableDays.map((day) => (
                    <span key={day} className="badge badge-outline font-semibold">{day}</span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-base-content/60">Consultation fee</p>
              <p className="text-3xl font-extrabold text-teal-700 dark:text-teal-400">
                {taka(doctor.fee)}
              </p>
            </div>
            <span className="badge badge-success font-bold">Slots guaranteed</span>
          </div>

          <h2 className="mt-6 font-extrabold">Available slots</h2>
          {dates.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-base-200 p-4 text-sm text-base-content/70">
              No upcoming slots are published for this doctor yet. Please check
              back soon or choose another specialist.
            </p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {dates.map((date) => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => {
                      setSelectedDate(date);
                      setSelectedSlot(null);
                    }}
                    className={`btn btn-sm rounded-xl ${selectedDate === date ? "btn-primary" : "btn-outline"}`}
                  >
                    {formatDate(date)}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {daySlots.map((slot) => (
                  <button
                    key={slot._id}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-2xl border px-3 py-3 text-left transition ${
                      selectedSlot?._id === slot._id
                        ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-600/30"
                        : "border-base-300 hover:border-teal-500 hover:bg-teal-500/5"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-extrabold">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                    </span>
                    <span className={`mt-1 flex items-center gap-1 text-xs font-semibold ${selectedSlot?._id === slot._id ? "text-teal-50" : "text-base-content/60"}`}>
                      {slot.mode === "Online" ? <Video className="h-3.5 w-3.5" /> : <Hospital className="h-3.5 w-3.5" />}
                      {slot.mode} · {taka(slot.fee)}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          <label className="form-control mt-5">
            <span className="label-text mb-1.5 font-bold">
              Describe your symptoms <span className="font-medium text-base-content/50">(optional)</span>
            </span>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              rows={3}
              placeholder="e.g. Chest discomfort while climbing stairs for the last 2 weeks…"
              className="textarea textarea-bordered rounded-2xl"
            />
          </label>

          <button
            type="button"
            onClick={book}
            disabled={booking || paying || !selectedSlot}
            className="btn btn-primary mt-5 w-full rounded-2xl"
          >
            {(booking || paying) && <LoaderCircle className="h-5 w-5 animate-spin" />}
            {selectedSlot
              ? `Book ${formatTime(selectedSlot.startTime)} & Pay ${taka(selectedSlot.fee)}`
              : "Select a slot to book"}
          </button>
          <p className="mt-3 text-center text-xs leading-relaxed text-base-content/60">
            Your slot is confirmed after payment. Double-booking is prevented —
            if another patient confirms first, you will be asked to pick a new slot.
          </p>
        </aside>
      </div>
      {checkoutModal}
    </div>
  );
}
