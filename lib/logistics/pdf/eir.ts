import { basePdf, drawFooter, fieldRows, section } from "./pdfBase";
import type { Booking } from "@/lib/logistics/store";

export function generateEIR(booking: Booking) {
  const ref = `EIR-${booking.ref}`;
  const doc = basePdf({
    title: "Equipment Interchange Receipt",
    reference: ref,
  });
  let y = 88;

  y = section(doc, y, "Equipment Interchange");
  y = fieldRows(doc, y, [
    {
      k: "Container Number",
      v: `${booking.carrierName.slice(0, 4).toUpperCase()}U${Math.floor(1000000 + Math.random() * 8999999)}`,
    },
    { k: "Size / Type", v: booking.containerType ?? "40HC" },
    { k: "Place of Interchange", v: `${booking.pol} Terminal 2` },
    { k: "Condition", v: "Sound — No visible damage" },
    { k: "Date / Time", v: new Date().toLocaleString() },
    {
      k: "Vehicle Number",
      v: `TRK-${Math.floor(1000 + Math.random() * 8999)}-LA`,
    },
    { k: "Carrier", v: booking.carrierName },
    { k: "Vessel / Voyage", v: "MV Atlantic Pearl V.245E" },
    { k: "Consignee", v: "Eurosupply BV" },
    { k: "Seal Number", v: `SL${Math.floor(100000 + Math.random() * 899999)}` },
  ]);

  y = section(doc, y, "Remarks");
  doc.setFontSize(9);
  doc.text(
    "Container received in apparent good order. Inspection completed by terminal yard team. No exceptions noted.",
    40,
    y + 12,
    { maxWidth: 520 }
  );
  y += 60;

  // QR placeholder
  doc.setDrawColor(20, 20, 30);
  doc.rect(40, y, 80, 80);
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 130);
  doc.text("Container tracking QR", 40, y + 96);

  doc.setDrawColor(140, 140, 140);
  doc.line(360, y + 60, 560, y + 60);
  doc.setFontSize(9);
  doc.setTextColor(20, 20, 30);
  doc.text(`For Carrier — ${booking.carrierName}`, 360, y + 74);

  drawFooter(doc);
  doc.save(`${ref}.pdf`);
}
