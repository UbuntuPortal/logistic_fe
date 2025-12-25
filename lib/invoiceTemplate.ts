export function invoiceHTML(data: any) {
  const { invoiceNumber, user, items, total } = data;

  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 40px;
      color: #333;
    }

    .invoice-box {
      position: relative;
      max-width: 800px;
      margin: auto;
      padding: 30px;
      border: 1px solid #eee;
    }

    /* WATERMARK */
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      opacity: 0.05;
      z-index: 0;
    }

    .watermark img {
      width: 400px;
    }

    .content {
      position: relative;
      z-index: 1;
    }

    h1 {
      margin-bottom: 10px;
    }

    .company {
      text-align: right;
    }

    table {
      width: 100%;
      margin-top: 30px;
      border-collapse: collapse;
    }

    table th {
      background: #f5f5f5;
      padding: 10px;
      text-align: left;
    }

    table td {
      padding: 10px;
      border-bottom: 1px solid #eee;
    }

    .total {
      text-align: right;
      margin-top: 20px;
      font-size: 18px;
      font-weight: bold;
    }

    .footer {
      margin-top: 40px;
      font-size: 12px;
      text-align: center;
      color: #777;
    }
  </style>
</head>

<body>
  <div class="invoice-box">

    <!-- WATERMARK LOGO -->
    <div class="watermark">
      <img src="https://drive.google.com/file/d/1yM6kP4LyjBkhMYqBJDh5ZXRhb0DW0u-9/view?usp=sharing" />
    </div>

    <div class="content">
      <table>
        <tr>
          <td>
            <h1>INVOICE</h1>
            <p>Invoice #: ${invoiceNumber}</p>
            <p>Date: ${new Date().toLocaleDateString()}</p>
          </td>
          <td class="company">
            <strong>Your Company</strong><br />
            Lagos, Nigeria<br />
            support@yourcompany.com
          </td>
        </tr>
      </table>

      <p><strong>Billed To:</strong> ${user.name}</p>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Amount (₦)</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (item: any) =>
                `<tr>
                  <td>${item.name}</td>
                  <td>${item.price.toLocaleString()}</td>
                </tr>`
            )
            .join("")}
        </tbody>
      </table>

      <div class="total">
        Total: ₦${total.toLocaleString()}
      </div>

      <div class="footer">
        Thank you for your business
      </div>
    </div>
  </div>
</body>
</html>
`;
}
