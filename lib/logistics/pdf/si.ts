import { basePdf, drawFooter, fieldRows, section, autoTable } from "./pdfBase";
import type { Booking } from "@/lib/logistics/store";

export function generateSI(booking: Booking) {
  const ref = `SI-${booking.ref}`;
  const doc = basePdf({ title: "Shipping Instructions", reference: ref });
  let y = 88;

  y = section(doc, y, "Parties");
  y = fieldRows(doc, y, [
    { k: "Shipper", v: booking.shipperName },
    { k: "Consignee", v: "Eurosupply BV — Rotterdam NL" },
    { k: "Notify Party", v: "Same as Consignee" },
    { k: "Forwarder", v: "Ubuntu Africa Freight" },
  ]);

  y = section(doc, y, "Route & Vessel");
  y = fieldRows(doc, y, [
    { k: "Port of Loading", v: `${booking.pol} (${booking.polCode})` },
    { k: "Port of Discharge", v: `${booking.pod} (${booking.podCode})` },
    { k: "Carrier", v: booking.carrierName },
    { k: "ETD / ETA", v: `${booking.etd} → ${booking.eta}` },
  ]);

  y = section(doc, y, "Cargo");
  autoTable(doc, {
    startY: y,
    head: [
      [
        "Containers",
        "Type",
        "Commodity",
        "HS Code",
        "Weight (kg)",
        "Volume (CBM)",
      ],
    ],
    body: [
      [
        String(booking.containers),
        booking.containerType ?? "—",
        booking.commodity ?? "General Cargo",
        booking.hsCode ?? "—",
        (booking.weightKg ?? 0).toLocaleString(),
        String(booking.volumeCbm ?? "—"),
      ],
    ],
    headStyles: { fillColor: [107, 33, 168] },
    styles: { fontSize: 9 },
  });
  // @ts-expect-error autotable augments the doc at runtime, not in its types
  y = doc.lastAutoTable.finalY + 16;

  y = section(doc, y, "Freight Terms");
  y = fieldRows(doc, y, [
    { k: "Incoterms", v: "FOB" },
    { k: "Freight", v: "Prepaid" },
    { k: "Service Type", v: "FCL — Port to Port" },
    { k: "Movement", v: "CY/CY" },
  ]);

  doc.setFontSize(8);
  doc.setTextColor(120, 120, 130);
  doc.text(
    "Issued under FIATA-standard SI conventions. Subject to Ubuntu Africa terms of carriage.",
    32,
    y + 8
  );

  drawFooter(doc);
  doc.save(`${ref}.pdf`);
}
