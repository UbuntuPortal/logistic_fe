export function invoiceHTML(data: any) {
  const { invoiceNumber, user, workflow, steps, total } = data;
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Correct Base64 Logo (from ubuntu logo.png)
  const logoBase64 =
    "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 ";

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
      width: auto;
      height: 40px;
      margin-bottom: 8px;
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
      <img src="data:image/png;base64,${logoBase64}" alt="Watermark">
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
            <img src="data:image/png;base64,${logoBase64}" alt="Logo">
            <div class="company-details">
              Lagos, Nigeria<br>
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
            <div class="workflow-badge">${workflow.status}</div>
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
                      (step: any) => `
              <tr>
                <td>
                  <span class="step-name">${step.name}</span>
                  <span class="step-description">${step.description || "No description provided"}</span>
                </td>
                <td>${step.provider}</td>
                <td>${step.category}</td>
                <td style="text-align: right; font-weight: 600;">${parseFloat(step.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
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
        <span>📍 Lagos, Nigeria</span>
      </div>
      
      <p class="footer-disclaimer" style="opacity: 0.6; font-size: 9px; margin-top: 10px;">This is a computer-generated invoice and does not require a physical signature.</p>
      
      <div class="footer-badge">Official Document • Ubuntu Portal Logistics</div>
    </div>
  </div>
</body>
</html>
`;
}
