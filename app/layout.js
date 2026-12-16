import { Toaster } from "react-hot-toast";
import AuthProvider from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata = {
  title: {
    default: "CareSync — Telehealth & Specialist Care Booking",
    template: "%s | CareSync",
  },
  description:
    "Find verified medical specialists in Bangladesh, book guaranteed consultation slots, pay securely online and get AI-guided health triage with CareSync.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="caresync-light" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint (no light flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('caresync-theme');if(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)t='caresync-dark';if(t==='caresync-dark'||t==='caresync-light')document.documentElement.setAttribute('data-theme',t);}catch(e){}",
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-base-100 text-base-content antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3800,
              style: { borderRadius: "14px", fontWeight: 600 },
              success: { iconTheme: { primary: "#0d9488", secondary: "#fff" } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
