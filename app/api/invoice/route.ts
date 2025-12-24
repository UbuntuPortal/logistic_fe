import puppeteer from "puppeteer";
import { NextResponse } from "next/server";
import { invoiceHTML } from "@/lib/invoiceTemplate";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const data = await req.json();

  const browser = await puppeteer.launch({
    headless: true,
  });

  const page = await browser.newPage();
  await page.setContent(invoiceHTML(data), {
    waitUntil: "networkidle0",
  });

  const pdf = await page.pdf({
    format: "A4",
    printBackground: true,
  });

  await browser.close();

  return new NextResponse(pdf as any, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=invoice.pdf",
    },
  });
}
