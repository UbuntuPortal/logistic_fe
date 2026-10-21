import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export type PdfMeta = { title: string; reference: string };

export function basePdf(meta: PdfMeta): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  drawHeader(doc, meta);
  return doc;
}

export function drawHeader(doc: jsPDF, meta: PdfMeta) {
  const pageWidth = doc.internal.pageSize.getWidth();
  // Top navy band
  doc.setFillColor(26, 26, 62);
  doc.rect(0, 0, pageWidth, 72, "F");
  // Purple logo tile
  doc.setFillColor(94, 74, 155);
  doc.rect(32, 20, 150, 32, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Ubuntu Africa", 40, 40);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(216, 180, 254);
  doc.text("ubuntuport.com/bco", 40, 50);
  // Right side title/ref
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(meta.title.toUpperCase(), pageWidth - 32, 34, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Ref: ${meta.reference}`, pageWidth - 32, 50, { align: "right" });
  doc.setTextColor(20, 20, 30);
}

export function drawFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(220, 220, 226);
    doc.line(32, pageHeight - 40, pageWidth - 32, pageHeight - 40);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 130);
    doc.text(
      "© 2026 Ubuntu Africa. All rights reserved.",
      32,
      pageHeight - 24
    );
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 32, pageHeight - 24, {
      align: "right",
    });
    doc.setTextColor(20, 20, 30);
  }
}

export function saveAndOpen(doc: jsPDF, filename: string) {
  drawFooter(doc);
  doc.save(filename);
}

// helper: section heading
export function section(doc: jsPDF, y: number, text: string) {
  doc.setFillColor(245, 243, 250);
  doc.rect(32, y, doc.internal.pageSize.getWidth() - 64, 20, "F");
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(94, 74, 155);
  doc.text(text, 40, y + 14);
  doc.setTextColor(20, 20, 30);
  doc.setFont("helvetica", "normal");
  return y + 28;
}

// helper: 2-column field rows
export function fieldRows(
  doc: jsPDF,
  y: number,
  rows: { k: string; v: string }[]
) {
  const colWidth = (doc.internal.pageSize.getWidth() - 64) / 2;
  let leftY = y;
  let rightY = y;
  rows.forEach((r, idx) => {
    const isLeft = idx % 2 === 0;
    const cy = isLeft ? leftY : rightY;
    const x = isLeft ? 32 : 32 + colWidth;
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 130);
    doc.text(r.k.toUpperCase(), x + 4, cy + 10);
    doc.setFontSize(10);
    doc.setTextColor(20, 20, 30);
    doc.text(r.v || "—", x + 4, cy + 24);
    doc.setDrawColor(232, 232, 240);
    doc.line(x + 4, cy + 30, x + colWidth - 8, cy + 30);
    if (isLeft) leftY += 36;
    else rightY += 36;
  });
  return Math.max(leftY, rightY) + 8;
}

export { autoTable };
