// Central API helper. Every request sends cookies so the JWT httpOnly
// cookie from the CareSync server works across reloads and private routes.
// Bearer-token fallback: when client and server live on different domains
// (e.g. two Vercel subdomains), some browsers block the cross-site cookie
// as a third-party cookie. The login response also returns the JWT, which
// we keep in localStorage and send as an Authorization header, so auth
// keeps working even if the cookie is blocked.
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const TOKEN_KEY = "caresync-token";

export function saveToken(token) {
  if (typeof window !== "undefined" && token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearToken() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

function storedToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export async function apiFetch(path, options = {}) {
  const { body, method = body ? "POST" : "GET", headers, signal, ...rest } = options;
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(storedToken()
          ? { Authorization: `Bearer ${storedToken()}` }
          : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: signal || AbortSignal.timeout(20000),
      ...rest,
    });
  } catch (err) {
    throw new Error(
      err?.name === "TimeoutError"
        ? "The server took too long to respond. Please try again."
        : "Could not reach the CareSync server. Please check that the server is running and try again."
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const error = new Error(data.message || `Request failed (${res.status}). Please try again.`);
    error.status = res.status;
    // Session expired/suspended mid-use: tell AuthProvider to clear the
    // stale user instead of leaving a logged-in-looking navbar.
    if (
      res.status === 401 &&
      typeof window !== "undefined" &&
      storedToken() &&
      !path.startsWith("/api/auth/login") &&
      !path.startsWith("/api/auth/register")
    ) {
      window.dispatchEvent(new Event("caresync:unauthorized"));
    }
    throw error;
  }
  return data;
}

export const taka = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-IN")}`;

export function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatTime(time) {
  if (!time) return "";
  const [h, m] = String(time).split(":").map(Number);
  if (Number.isNaN(h)) return String(time);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

export const initials = (name = "") =>
  String(name || "")
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "CS";

export const roleLabel = (role) =>
  ({ admin: "Admin", operator: "Doctor", patient: "Patient" })[role] || role;

export const dashboardPath = (role) =>
  ({
    admin: "/dashboard/admin",
    operator: "/dashboard/operator",
    patient: "/dashboard/patient",
  })[role] || "/";

export const DEPARTMENTS = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
];

export const LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Sylhet",
  "Barishal",
];
