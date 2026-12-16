"use client";

import { Avatar, RoleBadge } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";

// Shared dashboard header + tab navigation for the three role dashboards.
export default function DashboardShell({ title, subtitle, tabs, activeTab, onTabChange, children }) {
  const { user } = useAuth();
  return (
    <div className="page-shell py-10 lg:py-14">
      <div className="hero-gradient flex flex-col gap-4 rounded-3xl px-6 py-7 text-white sm:flex-row sm:items-center sm:px-8">
        {user && <Avatar user={user} size="h-16 w-16 text-xl" />}
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
            {user && <RoleBadge role={user.role} />}
          </div>
          <p className="mt-1 text-sm text-teal-50/90">
            {subtitle || (user ? `Welcome back, ${user.name}.` : "")}
          </p>
        </div>
      </div>

      {tabs?.length > 0 && (
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Dashboard sections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
                activeTab === tab.id
                  ? "bg-teal-600 text-white shadow-md shadow-teal-600/30"
                  : "border border-base-300 bg-base-100 hover:border-teal-500"
              }`}
            >
              {tab.icon && <tab.icon className="h-4.5 w-4.5" />}
              {tab.label}
              {tab.badge !== undefined && tab.badge !== null && (
                <span className={`badge badge-sm font-bold ${activeTab === tab.id ? "badge-ghost text-white" : "badge-primary"}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6">{children}</div>
    </div>
  );
}
