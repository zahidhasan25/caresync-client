"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  Ban,
  BarChart3,
  CalendarCheck,
  Check,
  LoaderCircle,
  Mail,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { apiFetch, formatDateTime, initials, taka } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import DashboardShell from "@/components/DashboardShell";
import { BarChart, EmptyState, RequireRole, RoleBadge, SafeImage, StatCard, StatusBadge } from "@/components/ui";

function DoctorRow({ doctor, busy, onAction }) {
  return (
    <article className="flex flex-wrap items-center gap-4 rounded-3xl border border-base-300 bg-base-100 p-4 shadow-sm sm:px-5">
      {doctor.image ? (
        <SafeImage src={doctor.image} alt={doctor.name} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
      ) : (
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-teal-500/10 font-extrabold text-teal-700">
          {initials(doctor.name)}
        </span>
      )}
      <div className="min-w-52 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-extrabold">
          {doctor.name}
          {doctor.verified && <BadgeCheck className="h-4.5 w-4.5 text-teal-500" aria-label="Verified" />}
          <StatusBadge status={doctor.status} />
        </p>
        <p className="text-sm text-base-content/65">
          {doctor.specialty} · {doctor.department} · {doctor.clinic}, {doctor.location}
        </p>
        <p className="text-xs text-base-content/55">
          {doctor.degree} · {doctor.experienceYears}+ years · Fee {taka(doctor.fee)} · {doctor.email}
        </p>
        <p className="text-xs font-semibold text-base-content/65">
          Medical registration / licence no.: {doctor.registrationNo || "Not provided — ask the doctor to add it in Profile Settings"}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {doctor.status !== "approved" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction(`/api/admin/doctors/${doctor._id}/approve`, "PATCH")}
            className="btn btn-success btn-sm rounded-xl text-white"
          >
            <Check className="h-4 w-4" /> Approve
          </button>
        )}
        {doctor.status === "pending" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction(`/api/admin/doctors/${doctor._id}/reject`, "PATCH")}
            className="btn btn-outline btn-error btn-sm rounded-xl"
          >
            <X className="h-4 w-4" /> Reject
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            onAction(`/api/admin/doctors/${doctor._id}/verify`, "PATCH", { verified: !doctor.verified })
          }
          className="btn btn-outline btn-sm rounded-xl"
        >
          <ShieldCheck className="h-4 w-4" />
          {doctor.verified ? "Remove verification" : "Verify badge"}
        </button>
      </div>
    </article>
  );
}

function AdminContent() {
  const { user } = useAuth();
  const [tab, setTab] = useState("overview");
  const [analytics, setAnalytics] = useState(null);
  const [doctors, setDoctors] = useState(null);
  const [users, setUsers] = useState(null);
  const [transactions, setTransactions] = useState(null);
  const [tickets, setTickets] = useState(null);
  const [busyId, setBusyId] = useState("");

  const loadAll = useCallback(async () => {
    const results = await Promise.allSettled([
      apiFetch("/api/analytics/admin"),
      apiFetch("/api/admin/doctors"),
      apiFetch("/api/admin/users"),
      apiFetch("/api/admin/transactions"),
      apiFetch("/api/admin/tickets"),
    ]);
    const [analyticsRes, doctorsRes, usersRes, transactionsRes, ticketsRes] = results;
    if (analyticsRes.status === "fulfilled") setAnalytics(analyticsRes.value.data);
    else setAnalytics(undefined);
    if (doctorsRes.status === "fulfilled") setDoctors(doctorsRes.value.data || []);
    else setDoctors([]);
    if (usersRes.status === "fulfilled") setUsers(usersRes.value.data || []);
    else setUsers([]);
    if (transactionsRes.status === "fulfilled") setTransactions(transactionsRes.value.data || []);
    else setTransactions([]);
    if (ticketsRes.status === "fulfilled") setTickets(ticketsRes.value.data || []);
    else setTickets([]);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const action = async (path, method, body, busyKey = path) => {
    setBusyId(busyKey);
    try {
      const res = await apiFetch(path, { method, body });
      toast.success(res.message || "Updated successfully.");
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  };

  const pendingDoctors = (doctors || []).filter((d) => d.status === "pending");
  const tabs = [
    { id: "overview", label: "Global Overview", icon: BarChart3 },
    { id: "doctors", label: "Doctor Verification", icon: Stethoscope, badge: pendingDoctors.length || doctors?.length },
    { id: "users", label: "User Management", icon: Users, badge: users?.length },
    { id: "transactions", label: "Transaction Audit", icon: ReceiptText, badge: transactions?.length },
    { id: "tickets", label: "Support Tickets", icon: Mail, badge: tickets?.length },
  ];

  return (
    <DashboardShell
      title="Admin Dashboard"
      subtitle={user ? `Welcome, ${user.name}. Verify doctors and monitor the whole platform.` : ""}
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === "overview" && (
        analytics === undefined ? (
          <EmptyState
            icon={BarChart3}
            title="Analytics could not be loaded"
            message="Please check that the server is running, then reload this page."
          />
        ) : analytics === null ? (
          <div className="skeleton h-80 w-full rounded-3xl" />
        ) : (
          <div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={Wallet} label="Platform revenue" value={taka(analytics.totalRevenue)} hint={`${analytics.paidTransactions} paid transactions`} />
              <StatCard icon={Users} label="Total users" value={analytics.totalUsers} hint="Patients, doctors and admins" />
              <StatCard icon={Stethoscope} label="Approved doctors" value={analytics.totalDoctors} hint={`${analytics.pendingDoctors} pending verification`} />
              <StatCard icon={CalendarCheck} label="Active appointments" value={analytics.activeAppointments} hint={`${analytics.totalAppointments} appointments all time`} />
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
                <h3 className="font-extrabold">Top specialties by appointments</h3>
                <BarChart data={analytics.topSpecialties || []} valueKey="appointments" labelKey="department" />
              </section>
              <section className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
                <h3 className="font-extrabold">Revenue by department</h3>
                <BarChart
                  data={analytics.topSpecialties || []}
                  valueKey="revenue"
                  labelKey="department"
                  format={(v) => taka(v)}
                  color="bg-emerald-500"
                />
              </section>
            </div>
            {pendingDoctors.length > 0 && (
              <div className="mt-6 rounded-3xl bg-amber-500/10 p-5 ring-1 ring-amber-500/25">
                <p className="font-extrabold text-amber-700 dark:text-amber-300">
                  {pendingDoctors.length} doctor application{pendingDoctors.length === 1 ? "" : "s"} waiting for verification
                </p>
                <button type="button" onClick={() => setTab("doctors")} className="btn btn-warning btn-sm mt-3 rounded-xl">
                  Review applications
                </button>
              </div>
            )}
          </div>
        )
      )}

      {tab === "doctors" && (
        doctors === null ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-24 w-full rounded-3xl" />)}</div>
        ) : (
          <div className="space-y-6">
            <section>
              <h2 className="mb-3 text-lg font-extrabold">
                Pending applications ({pendingDoctors.length})
              </h2>
              {pendingDoctors.length === 0 ? (
                <EmptyState icon={BadgeCheck} title="No pending applications" message="Every doctor application has been reviewed. New registrations will appear here for approval." />
              ) : (
                <div className="space-y-3">
                  {pendingDoctors.map((doctor) => (
                    <DoctorRow key={doctor._id} doctor={doctor} busy={busyId.includes(doctor._id)} onAction={action} />
                  ))}
                </div>
              )}
            </section>
            <section>
              <h2 className="mb-3 text-lg font-extrabold">All doctors ({doctors.length})</h2>
              <div className="space-y-3">
                {doctors.map((doctor) => (
                  <DoctorRow key={doctor._id} doctor={doctor} busy={busyId.includes(doctor._id)} onAction={action} />
                ))}
              </div>
            </section>
          </div>
        )
      )}

      {tab === "users" && (
        users === null ? (
          <div className="skeleton h-64 w-full rounded-3xl" />
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-base-300 bg-base-100 shadow-sm">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Change role</th>
                  <th className="text-right">Account</th>
                </tr>
              </thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account._id}>
                    <td>
                      <p className="font-extrabold">{account.name}</p>
                      <p className="text-xs text-base-content/55">{account.email}</p>
                    </td>
                    <td><RoleBadge role={account.role} /></td>
                    <td><StatusBadge status={account.status || "active"} /></td>
                    <td>
                      <select
                        value={account.role}
                        disabled={busyId === account._id}
                        onChange={(e) =>
                          action(`/api/admin/users/${account._id}/role`, "PATCH", { role: e.target.value }, account._id)
                        }
                        className="select select-bordered select-sm rounded-xl"
                        aria-label={`Change role for ${account.name}`}
                      >
                        <option value="patient">Patient</option>
                        <option value="operator">Doctor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="text-right">
                      {account.role === "admin" ? (
                        <span className="text-xs font-semibold text-base-content/50">Protected</span>
                      ) : account.status === "suspended" ? (
                        <button
                          type="button"
                          disabled={busyId === account._id}
                          onClick={() =>
                            action(`/api/admin/users/${account._id}/status`, "PATCH", { status: "active" }, account._id)
                          }
                          className="btn btn-success btn-xs rounded-lg text-white"
                        >
                          Reactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === account._id}
                          onClick={() =>
                            action(`/api/admin/users/${account._id}/status`, "PATCH", { status: "suspended" }, account._id)
                          }
                          className="btn btn-outline btn-error btn-xs rounded-lg"
                        >
                          <Ban className="h-3.5 w-3.5" /> Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === "transactions" && (
        transactions === null ? (
          <div className="skeleton h-64 w-full rounded-3xl" />
        ) : transactions.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No transactions yet" message="SSLCommerz and demo payments will be audited here with transaction IDs and status." />
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-base-300 bg-base-100 shadow-sm">
            <table className="table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Booking ref</th>
                  <th>Date</th>
                  <th>Gateway</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((payment) => (
                  <tr key={payment._id}>
                    <td className="font-mono text-xs font-bold">{payment.transactionId}</td>
                    <td className="font-mono text-xs">{String(payment.bookingRef || "").slice(0, 18)}</td>
                    <td>{formatDateTime(payment.paidAt || payment.createdAt)}</td>
                    <td className="capitalize">{payment.gateway === "demo" ? "Demo" : payment.gateway === "stripe" ? "Stripe" : "SSLCommerz"}</td>
                    <td className="font-extrabold">{taka(payment.amount)}</td>
                    <td><StatusBadge status={payment.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === "tickets" && (
        tickets === null ? (
          <div className="skeleton h-64 w-full rounded-3xl" />
        ) : tickets.length === 0 ? (
          <EmptyState icon={Mail} title="No support tickets" message="Messages from the contact page will arrive here for the admin team." />
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <article key={ticket._id} className="rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold">{ticket.subject}</h3>
                    <p className="text-sm text-base-content/60">
                      {ticket.name} · {ticket.email} · {formatDateTime(ticket.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={ticket.status} />
                </div>
                <p className="mt-3 leading-relaxed text-base-content/75">{ticket.message}</p>
                <a
                  href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Re: ${ticket.subject}`)}`}
                  className="btn btn-outline btn-sm mt-4 rounded-xl"
                >
                  <Mail className="h-4 w-4" /> Reply by email
                </a>
              </article>
            ))}
          </div>
        )
      )}

      {busyId && (
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-base-content/60">
          <LoaderCircle className="h-4 w-4 animate-spin text-teal-600" /> Updating…
        </p>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <RequireRole roles={["admin"]}>
      <AdminContent />
    </RequireRole>
  );
}
