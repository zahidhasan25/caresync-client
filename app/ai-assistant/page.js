"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ArrowRight, Bot, LoaderCircle, Send, ShieldAlert, Sparkles, UserRound } from "lucide-react";
import { apiFetch, taka } from "@/lib/api";
import { SectionHeading } from "@/components/ui";

const SUGGESTIONS = [
  "I have chest pain and shortness of breath",
  "My 3-year-old baby has fever and cough",
  "Itchy skin rash for two weeks",
  "Severe knee joint pain while walking",
  "Frequent migraine headache with dizziness",
];

const WELCOME = {
  role: "assistant",
  text: "Hello, I am the CareSync AI Health Assistant. Describe your symptoms or health question, and I will recommend the right specialist department for you.",
};

export default function AiAssistantPage() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || sending) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: message }]);
    setSending(true);
    try {
      const res = await apiFetch("/api/ai/health-assistant", { body: { message } });
      const data = res.data || {};
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data.reply,
          department: data.recommendedDepartment,
          specialists: data.suggestedSpecialists || [],
          disclaimer: data.disclaimer,
        },
      ]);
    } catch (err) {
      toast.error(err.message);
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: "Sorry, I could not process that right now. Please try again, or browse specialists by department.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-shell py-12 lg:py-16">
      <SectionHeading
        eyebrow="AI Health Assistant"
        title="Which specialist do you need?"
        subtitle="Describe your symptoms in plain language. Our AI gives initial triage guidance and suggests verified specialists you can book instantly."
      />

      <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-sm">
        <div className="hero-gradient flex items-center gap-3 px-6 py-4 text-white">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/30">
            <Sparkles className="h-6 w-6" />
          </span>
          <div>
            <p className="font-extrabold">CareSync AI Health Assistant</p>
            <p className="text-sm text-teal-100">Initial triage guidance · Available 24/7</p>
          </div>
          <span className="badge badge-success ml-auto font-bold">Online</span>
        </div>

        <div ref={scrollRef} className="chat-scroll h-[28rem] space-y-4 overflow-y-auto bg-base-200/40 px-4 py-5 sm:px-6">
          {messages.map((message, i) => (
            <div key={i} className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-white ${
                  message.role === "user" ? "bg-secondary" : "bg-gradient-to-br from-teal-500 to-emerald-600"
                }`}
              >
                {message.role === "user" ? <UserRound className="h-4.5 w-4.5" /> : <Bot className="h-4.5 w-4.5" />}
              </span>
              <div className={`max-w-[85%] ${message.role === "user" ? "text-right" : ""}`}>
                <div
                  className={`inline-block rounded-3xl px-4 py-3 text-left text-sm leading-relaxed shadow-sm ${
                    message.role === "user"
                      ? "rounded-tr-md bg-teal-600 text-white"
                      : "rounded-tl-md bg-base-100"
                  }`}
                >
                  {message.text}
                </div>

                {message.department && (
                  <div className="mt-2 text-left">
                    <span className="badge badge-primary font-bold">
                      Recommended: {message.department}
                    </span>
                  </div>
                )}

                {message.specialists?.length > 0 && (
                  <div className="mt-3 space-y-2 text-left">
                    {message.specialists.map((doctor) => (
                      <div
                        key={doctor._id}
                        className="flex items-center gap-3 rounded-2xl border border-base-300 bg-base-100 p-3 shadow-sm"
                      >
                        {doctor.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={doctor.image} alt={doctor.name} className="h-11 w-11 rounded-xl object-cover" />
                        ) : (
                          <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-500/10 font-extrabold text-teal-700">
                            {doctor.name.replace(/^Dr\.?\s+/i, "")[0]}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-extrabold">{doctor.name}</p>
                          <p className="truncate text-xs text-base-content/60">
                            {doctor.specialty} · {doctor.location} · {taka(doctor.fee)}
                          </p>
                        </div>
                        <Link href={`/doctors/${doctor._id}`} className="btn btn-primary btn-xs rounded-lg">
                          Book <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    ))}
                    <Link
                      href={`/doctors?department=${encodeURIComponent(message.department)}`}
                      className="btn btn-ghost btn-xs rounded-lg font-bold text-teal-700 dark:text-teal-300"
                    >
                      See all {message.department} specialists
                    </Link>
                  </div>
                )}

                {message.disclaimer && (
                  <p className="mt-2 flex gap-1.5 text-left text-[11px] leading-relaxed text-base-content/55">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                    {message.disclaimer}
                  </p>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-3 text-sm font-semibold text-base-content/60">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white">
                <Bot className="h-4.5 w-4.5" />
              </span>
              <span className="flex items-center gap-2 rounded-3xl rounded-tl-md bg-base-100 px-4 py-3 shadow-sm">
                <LoaderCircle className="h-4 w-4 animate-spin text-teal-600" />
                Analysing your symptoms…
              </span>
            </div>
          )}
        </div>

        <div className="border-t border-base-300 px-4 py-4 sm:px-6">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                disabled={sending}
                className="rounded-full border border-teal-600/30 bg-teal-500/5 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-600 hover:text-white dark:text-teal-200"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms… e.g. chest pain since yesterday"
              className="input input-bordered grow rounded-2xl"
              aria-label="Describe your symptoms"
            />
            <button type="submit" disabled={sending || !input.trim()} className="btn btn-primary rounded-2xl px-5">
              <Send className="h-4.5 w-4.5" /> <span className="hidden sm:inline">Send</span>
            </button>
          </form>
          <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-base-content/55">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            AI recommendations are for initial triage only and do not replace
            professional medical advice, diagnosis or treatment. In an emergency,
            call 999 or visit the nearest hospital.
          </p>
        </div>
      </div>
    </div>
  );
}
