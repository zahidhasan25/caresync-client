// Generates a downloadable PDF consultation invoice / payment receipt.
import { formatDate, formatDateTime, formatTime } from "@/lib/api";

export async function downloadInvoice({ appointment, payment, patientName }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const fee = Number(appointment?.fee ?? payment?.amount ?? 0);
  const transactionId = payment?.transactionId || "—";
  const bookingRef = payment?.bookingRef || appointment?._id || "—";

  // Header band
  doc.setFillColor(11, 42, 69);
  doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CareSync", 14, 15);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Telehealth & Specialist Care Booking Platform", 14, 21);
  doc.text("Dhanmondi 27, Dhaka 1209 · Hotline 16247", 14, 27);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("CONSULTATION INVOICE", 196, 15, { align: "right" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Issued: ${formatDateTime(new Date().toISOString())}`, 196, 21, { align: "right" });
  doc.text(`Transaction: ${transactionId}`, 196, 27, { align: "right" });

  let y = 46;
  const row = (label, value) => {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(90, 100, 110);
    doc.setFontSize(10);
    doc.text(label, 14, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(25, 35, 45);
    const lines = doc.splitTextToSize(String(value ?? "—"), 122);
    doc.text(lines, 70, y);
    y += Math.max(7, lines.length * 5 + 2);
  };
  const heading = (text) => {
    doc.setFillColor(230, 245, 243);
    doc.roundedRect(14, y - 5, 182, 9, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(11, 90, 84);
    doc.setFontSize(11);
    doc.text(text, 17, y + 1);
    y += 11;
  };

  heading("Appointment details");
  row("Patient", patientName || appointment?.patientName);
  row("Doctor", appointment?.doctorName);
  if (appointment?.doctorRegNo) row("Doctor registration no.", appointment.doctorRegNo);
  row("Department", appointment?.department);
  row("Date", appointment ? formatDate(appointment.date) : "—");
  row(
    "Time",
    appointment ? `${formatTime(appointment.startTime)} – ${formatTime(appointment.endTime)}` : "—"
  );
  row("Consultation mode", appointment?.mode);
  row("Appointment status", appointment?.status);
  row("Booking reference", bookingRef);

  y += 3;
  heading("Fee breakdown");
  row("Consultation fee", `BDT ${fee.toLocaleString("en-IN")}`);
  row("Platform charge", "BDT 0");
  row("VAT (included)", "BDT 0");
  doc.setDrawColor(13, 148, 136);
  doc.setLineWidth(0.4);
  doc.line(14, y - 3, 196, y - 3);
  y += 3;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(11, 90, 84);
  doc.text("Total paid", 14, y);
  doc.text(`BDT ${fee.toLocaleString("en-IN")}`, 196, y, { align: "right" });
  y += 9;

  heading("Payment confirmation");
  row("Payment status", payment?.status || appointment?.paymentStatus || "Paid");
  row("Gateway", payment?.gateway === "demo" ? "Demo (gateway keys pending)" : payment?.gateway === "stripe" ? "Stripe" : "SSLCommerz");
  row("Transaction ID", transactionId);
  row("Paid at", payment?.paidAt ? formatDateTime(payment.paidAt) : formatDateTime(new Date().toISOString()));

  if (appointment?.prescription) {
    y += 3;
    heading("Prescription summary");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(25, 35, 45);
    const lines = doc.splitTextToSize(appointment.prescription, 180);
    for (const line of lines) {
      if (y > 272) { doc.addPage(); y = 20; }
      doc.text(line, 14, y);
      y += 5;
    }
    y += 4;
  }

  doc.setFontSize(8.5);
  doc.setTextColor(120, 130, 140);
  doc.text(
    "This is a computer-generated invoice from CareSync and does not require a signature.",
    105,
    282,
    { align: "center" }
  );
  doc.text(
    "For support call 16247 or email support@caresync.com.bd with your transaction ID.",
    105,
    287,
    { align: "center" }
  );

  doc.save(`caresync-invoice-${transactionId}.pdf`);
}

// Downloadable consultation notes / prescription (operator + patient).
export async function downloadConsultationNotes({ appointment }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setFillColor(11, 42, 69);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("CareSync", 14, 14);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Consultation Notes & Digital Prescription", 14, 21);
  let y = 42;
  const row = (label, value) => {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(90, 100, 110);
    doc.setFontSize(10);
    doc.text(label, 14, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(25, 35, 45);
    const lines = doc.splitTextToSize(String(value ?? "—"), 122);
    doc.text(lines, 70, y);
    y += Math.max(7, lines.length * 5 + 2);
  };
  row("Patient", appointment?.patientName);
  row("Doctor", appointment?.doctorName);
  if (appointment?.doctorRegNo) row("Doctor registration no.", appointment.doctorRegNo);
  row("Department", appointment?.department);
  row("Date", appointment ? formatDate(appointment.date) : "—");
  row("Time", appointment ? `${formatTime(appointment.startTime)} - ${formatTime(appointment.endTime)}` : "—");
  row("Mode", appointment?.mode);
  const section = (title, text) => {
    if (!text) return;
    y += 4;
    if (y > 262) { doc.addPage(); y = 20; }
    doc.setFillColor(230, 245, 243);
    doc.roundedRect(14, y - 5, 182, 9, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(11, 90, 84);
    doc.setFontSize(11);
    doc.text(title, 17, y + 1);
    y += 11;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(25, 35, 45);
    doc.setFontSize(10);
    for (const line of doc.splitTextToSize(String(text), 180)) {
      if (y > 278) { doc.addPage(); y = 20; }
      doc.text(line, 14, y);
      y += 5;
    }
  };
  section("Symptoms / history", appointment?.symptoms);
  section("Prescription", appointment?.prescription);
  section("Consultation notes", appointment?.notes);
  doc.save(`caresync-consultation-notes-${appointment?._id || "appointment"}.pdf`);
}
