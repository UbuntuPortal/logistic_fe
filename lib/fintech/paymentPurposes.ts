export type PaymentPurposeOption = {
  id: string;
  code: string;
  label: string;
  description: string;
};

/** Purpose choices used by UATB's payment form. */
export const PAYMENT_PURPOSES: PaymentPurposeOption[] = [
  {
    id: "PURP-01",
    code: "SUPPLIER_PAYMENT",
    label: "Supplier / Goods Payment",
    description: "Payment for commercial goods, raw materials, or inventory",
  },
  {
    id: "PURP-02",
    code: "SERVICE_PAYMENT",
    label: "Professional Services",
    description: "Consulting, engineering, IT, legal, or accounting services",
  },
  {
    id: "PURP-03",
    code: "TRADE_SETTLEMENT",
    label: "Trade Settlement",
    description: "Settlement of international commercial trade contract",
  },
  {
    id: "PURP-04",
    code: "LOGISTICS_FREIGHT",
    label: "Logistics & Freight",
    description: "Shipping, air cargo, port handling, or customs clearance",
  },
  {
    id: "PURP-05",
    code: "PAYROLL_SALARY",
    label: "Payroll & Compensation",
    description: "Salary, wages, or contractor compensation",
  },
  {
    id: "PURP-06",
    code: "INTERCOMPANY_TRANSFER",
    label: "Intercompany Transfer",
    description:
      "Funds transfer between subsidiaries, branches, or parent entity",
  },
  {
    id: "PURP-07",
    code: "TAX_DUTIES",
    label: "Taxes & Regulatory Duties",
    description: "Customs duties, import VAT, or local regulatory fees",
  },
  {
    id: "PURP-08",
    code: "EXPENSE_REIMBURSEMENT",
    label: "Operational Expense",
    description: "Business operations, travel, or procurement reimbursements",
  },
  {
    id: "PURP-09",
    code: "DIVIDEND_PROFIT",
    label: "Dividend / Profit Distribution",
    description: "Distribution of earnings to shareholders or partners",
  },
  {
    id: "PURP-10",
    code: "OTHER_COMMERCIAL",
    label: "Other Commercial Purpose",
    description: "Other authorized commercial transaction",
  },
];
