"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  BarChart3,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  FileText,
  Hospital,
  LoaderCircle,
  Pencil,
  PlayCircle,
  Star,
  Trash2,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { apiFetch, formatDate, formatTime, taka } from "@/lib/api";
import { downloadConsultationNotes } from "@/lib/invoice";
import { useAuth } from "@/components/AuthProvider";
import DashboardShell from "@/components/DashboardShell";
import { BarChart, EmptyState, RequireRole, StatCard, StatusBadge } from "@/components/ui";

const todayPlus = (days) => {
  // Asia/Dhaka date (toISOString is UTC and lags a day in BD mornings).
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

function SlotsTab({ slots, reload }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    date: todayPlus(1),
    startTime: "10:00",
    endTime: "10:30",
    fee: "",
    mode: "In-Person",
  });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const resetForm = () => {
    setEditing(null);
    setForm({ date: todayPlus(1), startTime: "10:00", endTime: "10:30", fee: "", mode: "In-Person" });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.endTime <= form.startTime) {
      toast.error("End time must be after start time.");
      return;
    }
    setSaving(true);
    const payload = {
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      mode: form.mode,
      ...(form.fee !== "" ? { fee: Number(form.fee) } : {}),
    };
    try {
      const res = editing
        ? await apiFetch(`/api/slots/${editing._id}`, { method: "PATCH", body: payload })
        : await apiFetch("/api/slots", { body: payload });
      toast.success(res.message || (editing ? "Slot updated successfully." : "Slot created successfully."));
      resetForm();
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (slot) => {
    setEditing(slot);
    setForm({
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      fee: String(slot.fee),
      mode: slot.mode,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteSlot = async (slot) => {
    setBusyId(slot._id);
    try {
      const res = await apiFetch(`/api/slots/${slot._id}`, { method: "DELETE" });
      toast.success(res.message || "Slot deleted successfully.");
      if (editing?._id === slot._id) resetForm();
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  };

  const upcoming = (slots || []).filter((slot) => slot.date >= todayPlus(0));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="h-fit rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <CalendarPlus className="h-5 w-5 text-teal-600" />
          {editing ? "Edit consultation slot" : "Create consultation slot"}
        </h2>
        <p className="mt-1.5 text-sm text-base-content/65">
          Doctor identity, clinic and department are added automatically from
          your account ({user?.name}).
        </p>
        <div className="mt-5 space-y-4">
          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">Date</span>
            <input
              required
              type="date"
              min={todayPlus(0)}
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              className="input input-bordered rounded-2xl"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="form-control">
              <span className="label-text mb-1.5 font-bold">Start time</span>
              <input
                required
                type="time"
                value={form.startTime}
                onChange={(e) => update("startTime", e.target.value)}
                className="input input-bordered rounded-2xl"
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-1.5 font-bold">End time</span>
              <input
                required
                type="time"
                value={form.endTime}
                onChange={(e) => update("endTime", e.target.value)}
                className="input input-bordered rounded-2xl"
              />
            </label>
          </div>
          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">
              Consultation fee (৳) <span className="font-medium text-base-content/50">— blank uses your profile fee</span>
            </span>
            <input
              type="number"
              min="0"
              value={form.fee}
              onChange={(e) => update("fee", e.target.value)}
              placeholder="e.g. 1000"
              className="input input-bordered rounded-2xl"
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">Mode</span>
            <select
              value={form.mode}
              onChange={(e) => update("mode", e.target.value)}
              className="select select-bordered rounded-2xl"
            >
              <option value="In-Person">In-Person (clinic chamber)</option>
              <option value="Online">Online (video consultation)</option>
            </select>
          </label>
        </div>
        <div className="mt-6 flex gap-2">
          <button type="submit" disabled={saving} className="btn btn-primary flex-1 rounded-2xl">
            {saving && <LoaderCircle className="h-5 w-5 animate-spin" />}
            {editing ? "Save changes" : "Create slot"}
          </button>
          {editing && (
            <button type="button" onClick={resetForm} className="btn btn-ghost rounded-2xl">
              <X className="h-4 w-4" /> Cancel
            </button>
          )}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-base-content/55">
          Overlapping slots on the same day are rejected automatically, so your
          schedule can never double-book.
        </p>
      </form>

      <div className="lg:col-span-2">
        {slots === null ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-20 w-full rounded-3xl" />)}</div>
        ) : upcoming.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming slots"
            message="Create your first consultation slot using the form — patients will see it on your public profile instantly."
          />
        ) : (
          <div className="space-y-3">
            {upcoming.map((slot) => (
              <article
                key={slot._id}
                className="flex flex-wrap items-center gap-4 rounded-3xl border border-base-300 bg-base-100 p-4 shadow-sm sm:px-5"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-teal-500/10 text-teal-700 dark:text-teal-300">
                  {slot.mode === "Online" ? <Video className="h-6 w-6" /> : <Hospital className="h-6 w-6" />}
                </span>
                <div className="min-w-40 flex-1">
                  <p className="font-extrabold">{formatDate(slot.date)}</p>
                  <p className="text-sm text-base-content/65">
                    {formatTime(slot.startTime)} – {formatTime(slot.endTime)} · {slot.mode} · {slot.clinic}
                  </p>
                </div>
                <span className="font-extrabold text-teal-700 dark:text-teal-400">{taka(slot.fee)}</span>
                <span className={`badge font-bold ${slot.status === "booked" ? "badge-success" : "badge-ghost"}`}>
                  {slot.status === "booked" ? "Booked" : "Available"}
                </span>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => startEdit(slot)} className="btn btn-ghost btn-sm rounded-xl" aria-label="Edit slot">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSlot(slot)}
                    disabled={busyId === slot._id}
                    className="btn btn-ghost btn-sm rounded-xl text-error"
                    aria-label="Delete slot"
                  >
                    {busyId === slot._id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const NEXT_ACTIONS = {
  // Pending bookings confirm automatically when the patient pays, so there
  // is deliberately no manual Confirm button for unpaid appointments.
  Pending: [],
  Confirmed: [{ status: "In-Progress", label: "Start consultation", icon: PlayCircle, className: "btn-info text-white" }],
  "In-Progress": [{ status: "Completed", label: "Complete", icon: CheckCircle2, className: "btn-primary" }],
  Completed: [],
  Cancelled: [],
};

function QueueTab({ queue, reload }) {
  const [busyId, setBusyId] = useState("");
  const [prescriptions, setPrescriptions] = useState({});
  const [notes, setNotes] = useState({});

  const changeStatus = async (appointment, status) => {
    setBusyId(appointment._id);
    try {
      const res = await apiFetch(`/api/appointments/${appointment._id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success(res.message || `Appointment marked as ${status}.`);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  };

  const savePrescription = async (appointment) => {
    const prescription = (prescriptions[appointment._id] ?? appointment.prescription ?? "").trim();
    if (!prescription) {
      toast.error("Please write the prescription before saving.");
      return;
    }
    setBusyId(`rx-${appointment._id}`);
    try {
      const res = await apiFetch(`/api/appointments/${appointment._id}/prescription`, {
        method: "PATCH",
        body: { prescription, notes: notes[appointment._id] ?? appointment.notes ?? "" },
      });
      toast.success(res.message || "Prescription saved successfully.");
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  };

  if (queue === null) {
    return <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-40 w-full rounded-3xl" />)}</div>;
  }
  if (queue.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No patients in your queue yet"
        message="When patients book your slots, they will appear here with their symptom notes so you can prepare before each consultation."
      />
    );
  }

  return (
    <div className="space-y-4">
      {queue.map((appointment) => (
        <article key={appointment._id} className="rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold">{appointment.patientName}</h3>
              <p className="text-sm text-base-content/60">{appointment.patientEmail}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={appointment.status} />
              <StatusBadge status={appointment.paymentStatus} />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-base-content/70">
            <span>{formatDate(appointment.date)}</span>
            <span>{formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}</span>
            <span className="flex items-center gap-1.5">
              {appointment.mode === "Online" ? <Video className="h-4 w-4" /> : <Hospital className="h-4 w-4" />}
              {appointment.mode}
            </span>
            <span className="font-extrabold text-teal-700 dark:text-teal-400">{taka(appointment.fee)}</span>
          </div>
          {appointment.symptoms && (
            <p className="mt-3 rounded-2xl bg-base-200/70 px-4 py-2.5 text-sm">
              <strong>Patient symptoms / history:</strong> {appointment.symptoms}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {appointment.status === "Pending" && appointment.paymentStatus !== "Paid" && (
              <span className="badge badge-warning font-bold">Awaiting patient payment — confirms automatically</span>
            )}
            {(NEXT_ACTIONS[appointment.status] || []).map((action) => (
              <button
                key={action.status}
                type="button"
                onClick={() => changeStatus(appointment, action.status)}
                disabled={busyId === appointment._id}
                className={`btn btn-sm rounded-xl ${action.className}`}
              >
                {busyId === appointment._id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <action.icon className="h-4 w-4" />}
                {action.label}
              </button>
            ))}
            {["Pending", "Confirmed"].includes(appointment.status) && (
              <button
                type="button"
                onClick={() => changeStatus(appointment, "Cancelled")}
                disabled={busyId === appointment._id}
                className="btn btn-outline btn-error btn-sm rounded-xl"
              >
                Cancel appointment
              </button>
            )}
          </div>

          <div className="mt-5 grid gap-3 border-t border-base-300 pt-4 lg:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1.5 flex items-center gap-1.5 font-bold">
                <FileText className="h-4 w-4 text-teal-600" /> Digital prescription
              </span>
              <textarea
                rows={2}
                value={prescriptions[appointment._id] ?? appointment.prescription ?? ""}
                onChange={(e) => setPrescriptions((p) => ({ ...p, [appointment._id]: e.target.value }))}
                placeholder="e.g. Tab. Atorvastatin 10mg — 1 tablet at night for 30 days…"
                className="textarea textarea-bordered rounded-2xl"
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-1.5 font-bold">Consultation notes</span>
              <textarea
                rows={2}
                value={notes[appointment._id] ?? appointment.notes ?? ""}
                onChange={(e) => setNotes((n) => ({ ...n, [appointment._id]: e.target.value }))}
                placeholder="Clinical observations, test advice, follow-up plan…"
                className="textarea textarea-bordered rounded-2xl"
              />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => savePrescription(appointment)}
              disabled={
                busyId === `rx-${appointment._id}` ||
                ["Pending", "Cancelled"].includes(appointment.status)
              }
              className="btn btn-outline btn-primary btn-sm rounded-xl"
            >
              {busyId === `rx-${appointment._id}` ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              Save prescription & notes
            </button>
            {(appointment.prescription || appointment.notes) && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await downloadConsultationNotes({ appointment });
                    toast.success("Consultation notes downloaded.");
                  } catch {
                    toast.error("Could not generate the PDF. Please try again.");
                  }
                }}
                className="btn btn-ghost btn-sm rounded-xl"
              >
                Download notes (PDF)
              </button>
            )}
            {["Pending", "Cancelled"].includes(appointment.status) && (
              <span className="self-center text-xs font-semibold text-base-content/55">
                Prescription unlocks after payment confirms the appointment.
              </span>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function AnalyticsTab({ analytics }) {
  if (analytics === undefined) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Analytics could not be loaded"
        message="Please check that the server is running, then reload this page."
      />
    );
  }
  if (!analytics) {
    return <div className="skeleton h-80 w-full rounded-3xl" />;
  }
  const monthly = (analytics.monthly || []).map((m) => ({
    ...m,
    label: new Date(`${m.month}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
  }));
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Total revenue" value={taka(analytics.totalRevenue)} hint="Confirmed + completed consultations" />
        <StatCard icon={Users} label="Total appointments" value={analytics.totalAppointments} hint={`${analytics.completedAppointments} completed · ${analytics.pendingAppointments} pending`} />
        <StatCard icon={Star} label="Average rating" value={analytics.averageRating ? Number(analytics.averageRating).toFixed(1) : "New"} hint={`${analytics.totalReviews || 0} patient reviews`} />
        <StatCard icon={BarChart3} label="Average fee" value={taka(analytics.averageFee)} hint="Per consultation" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <h3 className="font-extrabold">Monthly revenue (MongoDB aggregation)</h3>
          <BarChart data={monthly} valueKey="revenue" labelKey="label" format={(v) => taka(v)} />
        </section>
        <section className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <h3 className="font-extrabold">Monthly appointment volume</h3>
          <BarChart data={monthly} valueKey="appointments" labelKey="label" color="bg-sky-500" />
        </section>
      </div>
    </div>
  );
}

function OperatorContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [tab, setTab] = useState(
    ["slots", "queue", "analytics"].includes(searchParams.get("tab"))
      ? searchParams.get("tab")
      : "slots"
  );
  const [slots, setSlots] = useState(null);
  const [queue, setQueue] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [doctorStatus, setDoctorStatus] = useState("");

  const loadAll = useCallback(async () => {
    const results = await Promise.allSettled([
      apiFetch("/api/slots/my"),
      apiFetch("/api/appointments/queue"),
      apiFetch("/api/analytics/operator"),
      apiFetch("/api/users/me"),
    ]);
    const [slotsRes, queueRes, analyticsRes, meRes] = results;
    if (meRes.status === "fulfilled") setDoctorStatus(meRes.value.doctor?.status || "");
    if (slotsRes.status === "fulfilled") setSlots(slotsRes.value.data || []);
    else {
      setSlots([]);
      toast.error(slotsRes.reason.message);
    }
    if (queueRes.status === "fulfilled") setQueue(queueRes.value.data || []);
    else setQueue([]);
    if (analyticsRes.status === "fulfilled") setAnalytics(analyticsRes.value.data);
    else setAnalytics(undefined);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const pendingCount = (queue || []).filter((a) => a.status === "Pending").length;
  const tabs = [
    { id: "slots", label: "Schedule & Slots", icon: CalendarClock, badge: slots?.length },
    { id: "queue", label: "My Patients Queue", icon: Users, badge: pendingCount || queue?.length },
    { id: "analytics", label: "Analytics & Earnings", icon: BarChart3 },
  ];

  return (
    <DashboardShell
      title="Doctor Dashboard"
      subtitle={user ? `Welcome, ${user.name}. Manage your schedule, patients and earnings.` : ""}
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {doctorStatus && doctorStatus !== "approved" && (
        <div className="mb-6 rounded-3xl bg-amber-500/10 p-5 ring-1 ring-amber-500/25">
          <p className="font-extrabold text-amber-700 dark:text-amber-300">
            Your doctor profile is {doctorStatus} admin approval
          </p>
          <p className="mt-1 text-sm text-base-content/70">
            Patients cannot see or book you yet, and slot creation unlocks
            after approval. Keep your registration number and degree updated
            in Profile Settings so the admin can verify you quickly.
          </p>
        </div>
      )}
      {tab === "slots" && <SlotsTab slots={slots} reload={loadAll} />}
      {tab === "queue" && <QueueTab queue={queue} reload={loadAll} />}
      {tab === "analytics" && <AnalyticsTab analytics={analytics} />}
    </DashboardShell>
  );
}

export default function OperatorDashboardPage() {
  return (
    <RequireRole roles={["operator"]}>
      <Suspense fallback={<div className="page-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-teal-600" /></div>}>
        <OperatorContent />
      </Suspense>
    </RequireRole>
  );
}
