"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  CalendarCheck,
  CalendarClock,
  CreditCard,
  Download,
  FileText,
  Heart,
  LoaderCircle,
  ReceiptText,
  Trash2,
  Video,
  Hospital,
} from "lucide-react";
import { apiFetch, formatDate, formatDateTime, formatTime, taka } from "@/lib/api";
import { downloadInvoice, downloadConsultationNotes } from "@/lib/invoice";
import { useAuth } from "@/components/AuthProvider";
import { useCheckout } from "@/components/Checkout";
import DashboardShell from "@/components/DashboardShell";
import { DoctorCard, EmptyState, RequireRole, StatCard, StatusBadge } from "@/components/ui";

function PatientContent() {
  const searchParams = useSearchParams();
  const { user, toggleWishlist } = useAuth();
  const { startPayment, paying, checkoutModal } = useCheckout();
  const [tab, setTab] = useState(
    ["appointments", "payments", "wishlist"].includes(searchParams.get("tab"))
      ? searchParams.get("tab")
      : "appointments"
  );
  const [appointments, setAppointments] = useState(null);
  const [payments, setPayments] = useState(null);
  const [wishlist, setWishlist] = useState(null);
  const [busyId, setBusyId] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [apptRes, payRes, wishRes] = await Promise.all([
        apiFetch("/api/appointments/my"),
        apiFetch("/api/payments/my"),
        apiFetch("/api/wishlist"),
      ]);
      setAppointments(apptRes.data || []);
      setPayments(payRes.data || []);
      setWishlist(wishRes.data || []);
    } catch (err) {
      toast.error(err.message);
      setAppointments([]);
      setPayments([]);
      setWishlist([]);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const cancelAppointment = async (appointment) => {
    setBusyId(appointment._id);
    try {
      const res = await apiFetch(`/api/appointments/${appointment._id}/cancel`, {
        method: "PATCH",
      });
      toast.success(res.message || "Appointment cancelled successfully.");
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  };

  const payNow = async (appointment) => {
    setBusyId(appointment._id);
    await startPayment(appointment);
    setBusyId("");
    loadAll();
  };

  const invoiceFor = async (payment) => {
    const appointment = (appointments || []).find((a) => a._id === payment.appointmentId);
    try {
      await downloadInvoice({ appointment, payment, patientName: user?.name });
      toast.success("Invoice downloaded.");
    } catch {
      toast.error("Could not generate the PDF invoice. Please try again.");
    }
  };

  const removeSaved = async (doctor) => {
    await toggleWishlist(doctor);
    loadAll();
  };

  const upcoming = (appointments || []).filter((a) =>
    ["Pending", "Confirmed", "In-Progress"].includes(a.status)
  );
  const completed = (appointments || []).filter((a) => a.status === "Completed");
  const totalPaid = (payments || [])
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const tabs = [
    { id: "appointments", label: "My Appointments", icon: CalendarCheck, badge: appointments?.length },
    { id: "payments", label: "Payment History", icon: ReceiptText, badge: payments?.length },
    { id: "wishlist", label: "Saved Specialists", icon: Heart, badge: wishlist?.length },
  ];

  return (
    <DashboardShell
      title="Patient Dashboard"
      subtitle={user ? `Welcome back, ${user.name}. Manage your consultations and payments.` : ""}
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={CalendarClock} label="Upcoming appointments" value={appointments ? upcoming.length : "—"} hint="Pending, confirmed or in progress" />
        <StatCard icon={CalendarCheck} label="Completed consultations" value={appointments ? completed.length : "—"} hint="With digital prescriptions" />
        <StatCard icon={CreditCard} label="Total paid" value={payments ? taka(totalPaid) : "—"} hint="Across all CareSync payments" />
      </div>

      {tab === "appointments" && (
        appointments === null ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-36 w-full rounded-3xl" />)}</div>
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No appointments yet"
            message="Book a verified specialist and your consultations, prescriptions and receipts will appear here."
            action={<Link href="/doctors" className="btn btn-primary rounded-xl">Find a specialist</Link>}
          />
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <article key={appointment._id} className="rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold">{appointment.doctorName}</h3>
                    <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
                      {appointment.department}
                    </p>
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
                    <strong>Your symptoms:</strong> {appointment.symptoms}
                  </p>
                )}
                {appointment.prescription && (
                  <p className="mt-3 flex gap-2 rounded-2xl bg-teal-500/10 px-4 py-2.5 text-sm">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    <span><strong>Prescription:</strong> {appointment.prescription}</span>
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {appointment.paymentStatus !== "Paid" && ["Pending", "Confirmed"].includes(appointment.status) && (
                    <button
                      type="button"
                      onClick={() => payNow(appointment)}
                      disabled={paying || busyId === appointment._id}
                      className="btn btn-primary btn-sm rounded-xl"
                    >
                      {busyId === appointment._id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                      Pay {taka(appointment.fee)} to confirm
                    </button>
                  )}
                  {appointment.status === "Pending" && (
                    <button
                      type="button"
                      onClick={() => cancelAppointment(appointment)}
                      disabled={busyId === appointment._id}
                      className="btn btn-outline btn-error btn-sm rounded-xl"
                    >
                      <Trash2 className="h-4 w-4" /> Cancel appointment
                    </button>
                  )}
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
                      className="btn btn-outline btn-sm rounded-xl"
                    >
                      <FileText className="h-4 w-4" /> Download notes (PDF)
                    </button>
                  )}
                  {appointment.paymentStatus === "Paid" && (
                    <button
                      type="button"
                      onClick={() =>
                        invoiceFor(
                          (payments || []).find((p) => p.appointmentId === appointment._id && p.status === "Paid") || {
                            transactionId: appointment._id,
                            amount: appointment.fee,
                            status: "Paid",
                          }
                        )
                      }
                      className="btn btn-outline btn-sm rounded-xl"
                    >
                      <Download className="h-4 w-4" /> Download invoice (PDF)
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      )}

      {tab === "payments" && (
        payments === null ? (
          <div className="skeleton h-64 w-full rounded-3xl" />
        ) : payments.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No payments yet"
            message="When you pay for a consultation, the transaction and downloadable PDF receipt will appear here."
            action={<Link href="/doctors" className="btn btn-primary rounded-xl">Book a consultation</Link>}
          />
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-base-300 bg-base-100 shadow-sm">
            <table className="table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Date</th>
                  <th>Gateway</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th className="text-right">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td className="font-mono text-xs font-bold">{payment.transactionId}</td>
                    <td>{formatDateTime(payment.paidAt || payment.createdAt)}</td>
                    <td className="capitalize">{payment.gateway === "demo" ? "Demo" : payment.gateway === "stripe" ? "Stripe" : "SSLCommerz"}</td>
                    <td className="font-extrabold">{taka(payment.amount)}</td>
                    <td><StatusBadge status={payment.status} /></td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => invoiceFor(payment)}
                        disabled={payment.status !== "Paid"}
                        className="btn btn-ghost btn-xs rounded-lg"
                      >
                        <Download className="h-3.5 w-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === "wishlist" && (
        wishlist === null ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-64 w-full rounded-3xl" />)}
          </div>
        ) : wishlist.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved specialists yet"
            message="Tap the heart on any doctor card to save them here for quick booking later."
            action={<Link href="/doctors" className="btn btn-primary rounded-xl">Browse specialists</Link>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((item) => (
              <div key={item._id} className="relative">
                <DoctorCard doctor={item.doctor} />
                <button
                  type="button"
                  onClick={() => removeSaved(item.doctor)}
                  className="btn btn-ghost btn-xs absolute bottom-5 left-5 rounded-lg text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {checkoutModal}
    </DashboardShell>
  );
}

export default function PatientDashboardPage() {
  return (
    <RequireRole roles={["patient"]}>
      <Suspense fallback={<div className="page-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-teal-600" /></div>}>
        <PatientContent />
      </Suspense>
    </RequireRole>
  );
}
