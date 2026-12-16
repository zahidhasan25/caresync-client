import Link from "next/link";
import { Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import { Logo } from "@/components/ui";


function FacebookLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function InstagramLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.554V9h3.565v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-20 bg-[#0b2a45] text-slate-200">
      <div className="page-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-300">
            Bangladesh&apos;s trusted telehealth platform — verified specialists,
            guaranteed appointment slots and secure online payment.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { label: "Facebook", href: "https://www.facebook.com", icon: <FacebookLogo /> },
              { label: "X (Twitter)", href: "https://x.com", icon: <XLogo /> },
              { label: "Instagram", href: "https://www.instagram.com", icon: <InstagramLogo /> },
              { label: "LinkedIn", href: "https://www.linkedin.com", icon: <LinkedinLogo /> },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 transition hover:bg-teal-500 hover:text-white"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="mb-4 font-bold text-white">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-teal-300" href="/doctors">Find Specialists</Link></li>
            <li><Link className="hover:text-teal-300" href="/departments">Clinics &amp; Departments</Link></li>
            <li><Link className="hover:text-teal-300" href="/how-it-works">How It Works</Link></li>
            <li><Link className="hover:text-teal-300" href="/ai-assistant">AI Health Assistant</Link></li>
            <li><Link className="hover:text-teal-300" href="/about">About Us</Link></li>
            <li><Link className="hover:text-teal-300" href="/contact">Contact</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="mb-4 font-bold text-white">Departments</h3>
          <ul className="space-y-2.5 text-sm">
            {["Cardiology", "Neurology", "Pediatrics", "Dermatology", "Orthopedics", "General Medicine"].map(
              (dept) => (
                <li key={dept}>
                  <Link
                    className="hover:text-teal-300"
                    href={`/doctors?department=${encodeURIComponent(dept)}`}
                  >
                    {dept}
                  </Link>
                </li>
              )
            )}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-white">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              CareSync Tower, Dhanmondi 27, Dhaka 1209, Bangladesh
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              Hotline: 16247 (8 AM – 10 PM)
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              support@caresync.com.bd
            </li>
          </ul>
          <p className="mt-5 flex gap-2 rounded-2xl bg-white/5 p-3 text-xs leading-relaxed text-slate-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            For medical emergencies call 999 or go to the nearest hospital emergency
            department immediately.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-shell flex flex-col items-center justify-between gap-3 py-5 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} CareSync. All rights reserved.</p>
          <p className="max-w-xl">
            Health disclaimer: CareSync connects you with registered medical
            professionals. Content on this site, including AI guidance, is for
            information only and does not replace professional medical advice,
            diagnosis or treatment.
          </p>
        </div>
      </div>
    </footer>
  );
}
