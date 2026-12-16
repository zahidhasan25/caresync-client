import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import { Logo } from "@/components/ui";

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
              { label: "Facebook", icon: <Facebook className="h-4 w-4" /> },
              { label: "X (Twitter)", icon: <XLogo /> },
              { label: "Instagram", icon: <Instagram className="h-4 w-4" /> },
              { label: "LinkedIn", icon: <Linkedin className="h-4 w-4" /> },
            ].map((social) => (
              <a
                key={social.label}
                href="#"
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
