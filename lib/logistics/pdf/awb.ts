import { basePdf, drawFooter, fieldRows, section, autoTable } from "./pdfBase";
import type { Booking } from "@/lib/logistics/store";

export function generateAWB(booking: Booking) {
  const awb = `${Math.floor(100 + Math.random() * 899)}-${Math.floor(10000000 + Math.random() * 89999999)}`;
  const ref = `AWB-${awb}`;
  const doc = basePdf({ title: "Air Waybill", reference: ref });
  let y = 88;

  y = section(doc, y, "Air Waybill");
  y = fieldRows(doc, y, [
    { k: "AWB Number", v: awb },
    { k: "Booking Ref", v: booking.ref },
    { k: "Carrier", v: booking.carrierName },
    { k: "Flight Date", v: booking.etd },
    { k: "Airport of Departure", v: `${booking.pol} (${booking.polCode})` },
    { k: "Airport of Destination", v: `${booking.pod} (${booking.podCode})` },
    { k: "Shipper", v: booking.shipperName },
    { k: "Consignee", v: "Eurosupply BV" },
  ]);

  y = section(doc, y, "Cargo Description");
  autoTable(doc, {
    startY: y,
    head: [
      ["Pieces", "Description", "Gross Wt (kg)", "Vol (CBM)", "Rate Class"],
    ],
    body: [
      [
        String(booking.containers),
        booking.commodity ?? "General Cargo",
        String(booking.weightKg ?? 0),
        String(booking.volumeCbm ?? "—"),
        "GCR",
      ],
    ],
    headStyles: { fillColor: [94, 74, 155] },
    styles: { fontSize: 10 },
  });

  drawFooter(doc);
  doc.save(`${ref}.pdf`);
  return awb;
}
