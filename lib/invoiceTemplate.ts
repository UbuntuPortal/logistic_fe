export interface InvoiceUser {
  name: string;
}

export interface InvoiceWorkflow {
  name: string;
  description: string;
  type: string;
  mode: string;
  duration: string;
  anticipatedAmount: string;
  currency: string;
  status?: string;
  createdAt?: Date;
}

export interface InvoiceStep {
  name: string;
  provider: string;
  duration?: string;
  category: string;
  amount: string | number;
  description?: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  user: InvoiceUser;
  workflow: InvoiceWorkflow;
  steps: InvoiceStep[];
  total: number;
}

export function invoiceHTML(data: InvoiceData) {
  const { invoiceNumber, user, workflow, steps, total } = data;
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    :root {
      --primary: #604c9f;
      --primary-light: #f1edff;
      --secondary: #493a7a;
      --text-dark: #1f1837;
      --text-muted: #6b7280;
      --border: #e5e7eb;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 0;
      color: var(--text-dark);
      line-height: 1.5;
      background-color: #f9fafb;
    }

    .invoice-container {
      background-color: white;
      width: 800px;
      margin: 0 auto;
      min-height: 1100px;
      display: flex;
      flex-direction: column;
      position: relative;
    }

    .invoice-wrapper {
      padding: 50px;
      flex-grow: 1;
    }

    /* WATERMARK */
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-15deg);
      opacity: 0.15;
      z-index: 0;
      pointer-events: none;
    }

    .watermark img {
      width: 500px;
    }

    .content {
      position: relative;
      z-index: 1;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
      border-bottom: 2px solid var(--primary-light);
      padding-bottom: 30px;
    }

    .header-left h1 {
      margin: 0;
      font-size: 36px;
      color: var(--primary);
      text-transform: uppercase;
      letter-spacing: 2px;
      font-weight: 800;
    }

    .header-left p {
      margin: 5px 0 0;
      color: var(--text-muted);
      font-size: 14px;
    }

    .logo-container {
      text-align: right;
    }

    .logo-container img {
      width: 100%;
      height: 35px;
      object-fit: contain;
    }

    .logo-container .company-details {
      font-size: 11px;
      color: var(--text-muted);
      line-height: 1.4;
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-bottom: 40px;
    }

    .info-section h3 {
      font-size: 11px;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-bottom: 10px;
      letter-spacing: 1px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 5px;
    }

    .info-section p {
      margin: 2px 0;
      font-size: 13px;
    }

    .workflow-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 600;
      background: var(--primary-light);
      color: var(--primary);
      margin-top: 5px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 40px;
    }

    th {
      background-color: var(--primary-light);
      color: var(--primary);
      text-align: left;
      padding: 12px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    td {
      padding: 15px 12px;
      border-bottom: 1px solid var(--border);
      font-size: 13px;
    }

    .step-name {
      font-weight: 600;
      color: var(--text-dark);
      font-size: 14px;
    }

    .step-description {
      font-size: 11px;
      color: var(--text-muted);
      display: block;
      margin-top: 3px;
    }

    .total-section {
      display: flex;
      justify-content: flex-end;
      margin-top: 30px;
    }

    .total-box {
      width: 250px;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
    }

    .total-row.grand-total {
      margin-top: 15px;
      padding-top: 15px;
      border-top: 2px solid var(--primary);
      font-size: 18px;
      font-weight: 700;
      color: var(--primary);
    }

    /* PREMIUM FOOTER */
    .footer {
      background-color: #fafbfc;
      border-top: 1px solid var(--border);
      padding: 40px 50px;
      text-align: center;
      position: relative;
    }

    .footer-accent {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60px;
      height: 4px;
      background-color: var(--primary);
      border-radius: 0 0 4px 4px;
    }

    .footer-text-top {
      font-size: 13px;
      color: var(--text-dark);
      font-weight: 700;
      margin-bottom: 15px;
    }

    .footer-divider {
      width: 80px;
      height: 1px;
      background-color: var(--border);
      margin: 15px auto;
    }

    .footer-links {
      display: flex;
      justify-content: center;
      gap: 20px;
      margin-bottom: 15px;
      font-size: 11px;
      color: var(--primary);
      font-weight: 600;
    }

    .footer-disclaimer {
      font-size: 10px;
      color: var(--text-muted);
      max-width: 500px;
      margin: 0 auto;
      line-height: 1.6;
    }

    .footer-badge {
      display: inline-block;
      margin-top: 20px;
      padding: 4px 12px;
      background-color: white;
      border: 1px solid var(--border);
      border-radius: 20px;
      font-size: 9px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="watermark">
      <img src="/ubuntu logo.png" alt="Watermark">
    </div>

    <div class="invoice-wrapper">
      <div class="content">
        <div class="header">
          <div class="header-left">
            <h1>Invoice</h1>
            <p>Transaction ID: INV-${invoiceNumber}</p>
            <p>Date: ${date}</p>
          </div>
          <div class="logo-container">
            <img src="/invoice-logo.png" alt="Logo">
            <div class="company-details">
              Kigali, Rwanda<br>
              support@ubuntuport.com<br>
              www.ubuntuport.com
            </div>
          </div>
        </div>

        <div class="info-grid">
          <div class="info-section">
            <h3>Billed To</h3>
            <p><strong>${user.name}</strong></p>
            <p>Recipient for Workflow: ${workflow.name}</p>
          </div>
          <div class="info-section">
            <h3>Workflow Overview</h3>
            <p><strong>Mode:</strong> ${workflow.mode}</p>
            <p><strong>Type:</strong> ${workflow.type}</p>
            <p><strong>Duration:</strong> ${workflow.duration}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 40%;">Service / Logistic Step</th>
              <th style="width: 20%;">Provider</th>
              <th style="width: 20%;">Category</th>
              <th style="width: 20%; text-align: right;">Amount (${workflow.currency})</th>
            </tr>
          </thead>
          <tbody>
            ${
              steps.length > 0
                ? steps
                    .map(
                      (step: InvoiceStep) => `
              <tr>
                <td>
                  <span class="step-name">${step.name}</span>
                  <span class="step-description">${step.description || "No description provided"}</span>
                </td>
                <td>${step.provider}</td>
                <td>${step.category}</td>
                <td style="text-align: right; font-weight: 600;">${parseFloat(String(step.amount)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
            `
                    )
                    .join("")
                : `
              <tr>
                <td>
                  <span class="step-name">${workflow.name}</span>
                  <span class="step-description">${workflow.description}</span>
                </td>
                <td>-</td>
                <td>General</td>
                <td style="text-align: right; font-weight: 600;">${parseFloat(workflow.anticipatedAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
            `
            }
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-box">
            <div class="total-row">
              <span style="color: var(--text-muted)">Subtotal</span>
              <span>${workflow.currency} ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div class="total-row">
              <span style="color: var(--text-muted)">Tax (0%)</span>
              <span>${workflow.currency} 0.00</span>
            </div>
            <div class="total-row grand-total">
              <span>Total</span>
              <span>${workflow.currency} ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- PREMIUM FOOTER -->
    <div class="footer">
      <div class="footer-accent"></div>
      <div class="footer-text-top">Thank you for choosing Ubuntu Portal!</div>
      <p class="footer-disclaimer">This document provides a comprehensive summary of your logistics and finance actions. For inquiries, please reach out to our dedicated support team.</p>
      
      <div class="footer-divider"></div>
      
      <div class="footer-links">
        <span>🌐 www.ubuntuport.com</span>
        <span>✉️ support@ubuntuport.com</span>
        <span>📍 Kigali, Rwanda</span>
      </div>
      
      <p class="footer-disclaimer" style="opacity: 0.6; font-size: 9px; margin-top: 10px;">This is a computer-generated invoice and does not require a physical signature.</p>
      
      <div class="footer-badge">Official Document • Ubuntu Portal Logistics</div>
    </div>
  </div>
</body>
</html>
`;
}
