import { basePdf, drawFooter, section, autoTable } from "./pdfBase";
import type { Booking } from "@/lib/logistics/store";
import { usd2 } from "@/lib/logistics/format";
import { GState } from "jspdf";

export function generateInvoice(booking: Booking) {
  const num = booking.ref.replace(/\D/g, "").padStart(8, "0");
  const invId = `INV-${num}`;
  const doc = basePdf({ title: "Commercial Invoice", reference: invId });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 88;

  // UNPAID watermark
  if (booking.paymentStatus !== "paid") {
    doc.saveGraphicsState();
    doc.setGState(new GState({ opacity: 0.12 }));
    doc.setFont("helvetica", "bold");
    doc.setFontSize(90);
    doc.setTextColor(255, 60, 60);
    doc.text("UNPAID", pageW / 2, 420, { align: "center", angle: -30 });
    doc.restoreGraphicsState();
    doc.setTextColor(20, 20, 30);
    doc.setFontSize(10);
  }

  // Title band
  doc.setFillColor(94, 74, 155);
  doc.rect(32, y, pageW - 64, 32, "F");
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("UbuntuPort Experience — Commercial Invoice", 44, y + 21);
  doc.setTextColor(20, 20, 30);
  y += 48;

  // Meta block
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Transaction ID: ${invId}`, 32, y);
  doc.text(`Date issued: ${new Date().toDateString()}`, pageW - 32, y, {
    align: "right",
  });
  y += 14;
  doc.text(`Booking Ref: ${booking.ref}`, 32, y);
  doc.text(
    `Status: ${booking.paymentStatus === "paid" ? "PAID" : "UNPAID"}`,
    pageW - 32,
    y,
    { align: "right" }
  );
  y += 20;

  // Billed To / Ship details
  y = section(doc, y, "Billed To");
  const colW = (pageW - 64) / 2;
  doc.setFontSize(10);
  doc.text(booking.shipperName, 40, y);
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 130);
  doc.text(booking.shipperEmail, 40, y + 12);
  doc.setTextColor(20, 20, 30);

  doc.setFontSize(10);
  doc.text("Ubuntu Africa Ltd.", 40 + colW, y);
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 130);
  doc.text("support@ubuntuport.com  ·  +250 791 834 736", 40 + colW, y + 12);
  doc.setTextColor(20, 20, 30);
  y += 32;

  // Workflow overview
  y = section(doc, y, "Workflow Overview");
  doc.setFontSize(9);
  const workflow = [
    `Mode: ${booking.mode}   ·   Carrier: ${booking.carrierName}`,
    `Route: ${booking.pol} (${booking.polCode}) → ${booking.pod} (${booking.podCode})`,
    `Cargo: ${booking.containers} × ${booking.containerType ?? booking.type}   ·   ETD ${booking.etd}   ·   ETA ${booking.eta}`,
    `Tracking ID: ${booking.trackingId ?? booking.ref}`,
  ];
  workflow.forEach(line => {
    doc.text(line, 40, y);
    y += 14;
  });
  y += 4;

  // Itemized table
  y = section(doc, y, "Itemized Charges");
  const markup = Math.round(booking.baseFreight * (booking.markupPct / 100));
  const items: [string, string, string][] = [
    [
      "1",
      `Ocean/Air Freight — ${booking.pol} → ${booking.pod}`,
      usd2(booking.baseFreight),
    ],
    ["2", "Origin Terminal Handling (THC)", usd2(150)],
    ["3", "Destination THC", usd2(125)],
    ["4", "B/L Fee", usd2(75)],
    ["5", "ISPS Surcharge", usd2(25)],
    ["6", "Bunker Adjustment Factor (BAF)", usd2(85)],
    ["7", "Currency Adjustment Factor (CAF)", usd2(45)],
  ];
  if (markup > 0)
    items.push([
      String(items.length + 1),
      `Ubuntu Africa Service Fee (${booking.markupPct}%)`,
      usd2(markup),
    ]);

  const sub = booking.baseFreight + 505 + markup;
  const tax = 0; // zero-rated cross-border freight
  const total = sub + tax;

  autoTable(doc, {
    startY: y,
    head: [["#", "Description", "Amount (USD)"]],
    body: items,
    foot: [
      ["", "Subtotal", usd2(sub)],
      ["", "Tax (0% zero-rated)", usd2(tax)],
      ["", "TOTAL", usd2(total)],
    ],
    headStyles: { fillColor: [10, 22, 40], textColor: 255 },
    footStyles: { fillColor: [94, 74, 155], textColor: 255, fontStyle: "bold" },
    styles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 32, halign: "center" },
      2: { halign: "right", cellWidth: 100 },
    },
  });
  // @ts-expect-error autotable augments the doc at runtime, not in its types
  y = doc.lastAutoTable.finalY + 20;

  // Remit
  y = section(doc, y, "Remit Payment To");
  doc.setFontSize(9);
  const remit = [
    "Beneficiary: Ubuntu Africa Ltd.",
    "Bank: Ubuntu Trust Bank",
    "Account No.: 2026-4471-882 (USD)",
    "SWIFT: UBNTNGLA",
    `Reference: ${booking.ref}`,
    "Or pay online via Ubuntu Africa at ubuntuport.com/bco",
  ];
  remit.forEach(line => {
    doc.text(line, 40, y);
    y += 13;
  });

  drawFooter(doc);
  doc.save(`${invId}.pdf`);
  return invId;
}
