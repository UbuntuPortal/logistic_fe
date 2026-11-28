import { basePdf, drawFooter, fieldRows, section, autoTable } from "./pdfBase";
import type { Booking } from "@/lib/logistics/store";
import { containerByCode } from "@/lib/logistics/reference";
import { dt } from "@/lib/logistics/format";

export function generateVGM(
  booking: Booking,
  signatory = "Authorized Representative"
) {
  const ref = `VGM-${booking.ref}`;
  const doc = basePdf({
    title: "Verified Gross Mass Certificate",
    reference: ref,
  });
  let y = 88;

  y = section(doc, y, "Container & Shipment");
  const ct = containerByCode(booking.containerType ?? "40HC");
  const tare = ct.tareKg;
  const cargo = booking.weightKg ?? 18000;
  const dunnage = 150;
  const vgm = cargo + dunnage + tare;

  y = fieldRows(doc, y, [
    { k: "Booking Reference", v: booking.ref },
    { k: "Container Type", v: ct.label },
    { k: "Carrier", v: booking.carrierName },
    { k: "Container Tare Weight", v: `${tare.toLocaleString()} kg` },
    { k: "POL → POD", v: `${booking.pol} → ${booking.pod}` },
    { k: "Cargo Weight", v: `${cargo.toLocaleString()} kg` },
    { k: "Shipper", v: booking.shipperName },
    { k: "Dunnage / Packaging", v: `${dunnage.toLocaleString()} kg` },
  ]);

  y = section(doc, y, "VGM Calculation (SOLAS VI/2)");
  autoTable(doc, {
    startY: y,
    head: [["Description", "Value"]],
    body: [
      ["Method Used", "Method 2 — Sum of weighted contents + tare"],
      ["Cargo Weight", `${cargo.toLocaleString()} kg`],
      ["Dunnage & Packaging", `${dunnage.toLocaleString()} kg`],
      ["Container Tare", `${tare.toLocaleString()} kg`],
      ["Verified Gross Mass (VGM)", `${vgm.toLocaleString()} kg`],
    ],
    theme: "striped",
    headStyles: { fillColor: [94, 74, 155], textColor: 255 },
    styles: { fontSize: 10 },
  });
  // @ts-expect-error autotable typing
  y = doc.lastAutoTable.finalY + 16;

  y = section(doc, y, "Declaration");
  doc.setFontSize(9);
  const declaration = `I hereby declare that the Verified Gross Mass of this packed container is ${vgm.toLocaleString()} kg as determined in accordance with SOLAS regulation VI/2.`;
  const split = doc.splitTextToSize(
    declaration,
    doc.internal.pageSize.getWidth() - 80
  );
  doc.text(split, 40, y + 8);
  y += split.length * 12 + 24;

  doc.setFontSize(9);
  doc.text(`Authorized Signatory: ${signatory}`, 40, y + 8);
  doc.text(`Date: ${dt(new Date())}`, 40, y + 24);
  doc.setDrawColor(140, 140, 140);
  doc.line(40, y + 50, 240, y + 50);
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 130);
  doc.text("Signature", 40, y + 62);

  drawFooter(doc);
  doc.save(`${ref}.pdf`);
}
