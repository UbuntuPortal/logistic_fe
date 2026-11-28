import { basePdf, drawFooter, fieldRows, section, autoTable } from "./pdfBase";
import type { Booking } from "@/lib/logistics/store";

export function generateHBL(booking: Booking) {
  const now = new Date();
  const seq = String(Math.floor(1000 + Math.random() * 8999));
  const hblNumber = `HBL-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${seq}`;
  const doc = basePdf({ title: "House Bill of Lading", reference: hblNumber });
  let y = 88;

  // Watermark
  doc.setTextColor(245, 240, 252);
  doc.setFontSize(70);
  doc.text("UBUNTU", 100, 520, { angle: -25 });
  doc.setTextColor(20, 20, 30);

  y = section(doc, y, "Parties");
  y = fieldRows(doc, y, [
    { k: "Shipper", v: booking.shipperName },
    { k: "Consignee", v: "Eurosupply BV — Rotterdam NL" },
    { k: "Notify Party", v: "Same as Consignee" },
    { k: "Issued By", v: "Ubuntu Africa (Carrier Agent)" },
  ]);

  y = section(doc, y, "Vessel & Voyage");
  y = fieldRows(doc, y, [
    { k: "Carrier", v: booking.carrierName },
    { k: "Vessel / Voyage", v: "MV Atlantic Pearl V.245E" },
    { k: "Port of Loading", v: `${booking.pol} (${booking.polCode})` },
    { k: "Port of Discharge", v: `${booking.pod} (${booking.podCode})` },
    { k: "Place of Receipt", v: booking.pol },
    { k: "Place of Delivery", v: booking.pod },
  ]);

  y = section(doc, y, "Description of Goods");
  autoTable(doc, {
    startY: y,
    head: [
      [
        "Marks & Nos",
        "Containers",
        "Description",
        "Gross Weight",
        "Measurement",
      ],
    ],
    body: [
      [
        "AS PER PACKING LIST",
        `${booking.containers} × ${booking.containerType ?? "FCL"}`,
        `${booking.commodity ?? "General Cargo"} — HS ${booking.hsCode ?? "—"}`,
        `${(booking.weightKg ?? 0).toLocaleString()} KG`,
        `${booking.volumeCbm ?? "—"} CBM`,
      ],
    ],
    headStyles: { fillColor: [10, 22, 40] },
    styles: { fontSize: 9 },
  });
  // @ts-expect-error autotable augments the doc at runtime, not in its types
  y = doc.lastAutoTable.finalY + 16;

  y = section(doc, y, "Freight & Charges");
  y = fieldRows(doc, y, [
    { k: "Freight Terms", v: "PREPAID" },
    { k: "Number of B/L Originals", v: "THREE (3) ORIGINALS" },
    { k: "Place of Issue", v: "Lagos, Nigeria" },
    { k: "Date of Issue", v: now.toDateString() },
  ]);

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 100);
  doc.text(
    "SHIPPED on board the vessel named above in apparent good order and condition, subject to terms on reverse.",
    32,
    y + 8,
    { maxWidth: 530 }
  );

  y += 36;
  doc.setDrawColor(140, 140, 140);
  doc.line(360, y + 30, 560, y + 30);
  doc.setFontSize(9);
  doc.setTextColor(20, 20, 30);
  doc.text("Authorized Signatory", 360, y + 44);
  doc.text("For Ubuntu Africa (as agent)", 360, y + 56);

  drawFooter(doc);
  doc.save(`${hblNumber}.pdf`);
  return hblNumber;
}
