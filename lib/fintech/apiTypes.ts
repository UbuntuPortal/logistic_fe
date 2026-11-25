// Shapes returned by the UATB Business Onboarding API (v1), as used by the
// embedded wallet. Field names are the API's own snake_case; the UI adapts
// them rather than renaming them here.

export const WALLET_TYPES = ["standard", "fx_balance"] as const;
export type WalletType = (typeof WALLET_TYPES)[number];

export const WALLET_TYPE_LABELS: Record<WalletType, string> = {
  standard: "Standard",
  fx_balance: "FX balance",
};

/** Currencies the API accepts for a wallet. */
export const WALLET_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "NGN",
  "KES",
  "GHS",
  "ZAR",
  "UGX",
  "TZS",
  "ZMW",
  "ETB",
  "XAF",
  "XOF",
  "AED",
  "CAD",
  "CNY",
  "INR",
  "JPY",
  "SAR",
] as const;

export type WalletStatus = "PENDING" | "ACTIVE" | "FAILED";

export interface VertoWallet {
  id: string;
  company: string;
  /** Ver-to's integer wallet id, needed by transfers and funding methods. */
  verto_wallet_id: number | null;
  currency: string;
  wallet_type: WalletType;
  custom_reference_label?: string;
  status: WalletStatus;
  total_balance: string;
  available_balance: string;
  is_default: boolean;
  is_disabled: boolean;
  funding_type: string | null;
  is_eligible_for_segregated_global_account: boolean;
  is_eligible_for_segregated_local_account: boolean;
  created_at: string;
  updated_at: string;
}

export interface VertoWalletCreateInput {
  currency: string;
  type: WalletType;
  customReferenceLabel?: string;
}

export interface VertoPayment {
  id: string;
  company: string;
  verto_reference: string | null;
  payment_id: string;
  payment_type: string;
  state: string;
  custom_payment_reference: string;
  is_split_payment: boolean;
  purpose_id: string;
  recur_frequency: string;
  scheduled_date: string | null;
  source_wallet: string | null;
  source_amount: string | null;
  target_account_id: string;
  target_company_id: string;
  verto_target_wallet_id: string;
  target_wallet: string | null;
  created_at: string;
  updated_at: string;
}

export type VertoPaymentType = "WALLET_PAYOUT" | "WALLET_TO_BUSINESS";

export interface VertoPaymentCreateInput {
  paymentType: VertoPaymentType;
  paymentId: string;
  sourceWalletId: string;
  sourceAmount: string;
  purposeId: string;
  targetAccountId?: string;
  targetCompanyId?: string;
  customPaymentReference?: string;
}

export interface VertoRecipient {
  id: string | number;
  status?: string;
  isArchived?: boolean;
  currency?: string;
  currencyId?: number;
  currencyName?: string;
  companyName?: string;
  firstName?: string;
  lastName?: string;
  customReferenceLabel?: string;
  accountNumber?: string;
  bankName?: string;
  bankCode?: string;
  paymentMode?: string;
  [key: string]: unknown;
}

export interface VertoRecipientPage {
  totalCount?: number;
  items?: VertoRecipient[];
}

export interface VertoPurposeCode {
  id?: string | number;
  purposeId?: string | number;
  code?: string;
  name?: string;
  purposeName?: string;
  description?: string;
  [key: string]: unknown;
}

/** Verto currency IDs used by its recipient creation API. */
export const VERTO_CURRENCY_IDS: Record<string, number> = {
  USD: 1,
  JPY: 2,
  GBP: 4,
  EUR: 5,
  NGN: 6,
  AED: 7,
  ZAR: 9,
  CAD: 10,
  SAR: 15,
  AUD: 17,
  CNY: 22,
  INR: 25,
  KES: 28,
  UGX: 38,
  ETB: 43,
  XAF: 48,
  XOF: 49,
  TZS: 50,
  GHS: 51,
  ZMW: 52,
};

export interface VertoRecipientCreateInput {
  currencyId: number;
  beneficiaryType: "company" | "individual" | "myOrganisation";
  paymentMode: "LOCAL" | "INTERNATIONAL" | "MOBILE_MONEY" | "HK_BANK";
  accountNumber: string;
  bankCode: string;
  bankName: string;
  bankAddress: { countryCode: string };
  companyName?: string;
  firstName?: string;
  lastName?: string;
  beneficiaryAddress?: { countryCode: string; addressLine1?: string };
  customReferenceLabel?: string;
  isSelfAccount?: boolean;
}

export interface VertoWalletTransfer {
  id: string;
  company: string;
  verto_reference: string | null;
  state: string;
  amount: string;
  currency: string;
  source_wallet: string;
  target_wallet_id: string | null;
  target_wallet: string | null;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface VertoWalletTransferCreateInput {
  amount: string;
  currency: string;
  sourceWalletId: number;
  targetWalletId: number;
  description?: string | null;
  externalUniqueRef?: string;
}

export interface VertoFxQuoteInput {
  sourceWalletId: number;
  targetWalletId: number;
  sourceAmount: string;
}

export interface VertoFxQuote {
  rate: string | number;
  expiry: string | null;
  vfxToken: string;
  amountFrom?: string | number | null;
  amountTo?: string | number | null;
}

export interface VertoFxTradeCreateInput extends VertoFxQuoteInput {
  vfxToken: string;
  paymentId: string;
  customPaymentReference?: string;
}

export interface VertoFxTrade {
  id?: string;
  reference?: string;
  state?: string;
  amountFrom?: string | number;
  amountTo?: string | number;
  rate?: string | number;
  [key: string]: unknown;
}

export interface VertoWalletFundingMethod {
  id: string;
  wallet: string;
  verto_funding_method_id: string;
  account_type: string;
  funds_type: string;
  account_name: string;
  account_number: string;
  bank_code: string;
  bank_name: string;
  bank_address: string;
  smart_wallet_ref: string | null;
  virtual_account_id: string;
  created_at: string;
  updated_at: string;
}

export interface OnboardingStatus {
  current_step: string;
  company_completed: boolean;
  documents_completed: boolean;
  submitted: boolean;
  submitted_at: string | null;
}

export interface VertoOnboardingStatus {
  company_status: string;
  linked_status: string;
  next_step: string;
}

export interface Company {
  id: string;
  legal_company_name: string;
  contact_email: string;
  contact_person: string;
  industry: string;
  categoryId?: string | null;
  registration_number: string;
  company_address: string;
  business_description?: string;
  created_at: string;
  updated_at: string;
}

export type KycDocumentType =
  | "certificate_of_incorporation"
  | "director_id"
  | "ubo_declaration"
  | "trade_license";

export const KYC_DOCUMENT_TYPES: Record<KycDocumentType, string> = {
  certificate_of_incorporation: "Certificate of Incorporation",
  director_id: "Director ID",
  ubo_declaration: "UBO Declaration",
  trade_license: "Trade License",
};

export interface KybDocument {
  id: string;
  document_type: KycDocumentType;
  file: string;
  uploaded_at: string;
}
