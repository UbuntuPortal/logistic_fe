export type LocalBeneficiary = {
  id: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  bankCode: string;
  currency: string;
  country: string;
  status: "APPROVED";
  paymentMode: string;
  customReferenceLabel?: string;
};

const STORAGE_KEY = "logistics_approved_beneficiaries_v1";

function storageKey(companyId?: string): string {
  return `${STORAGE_KEY}:${companyId || "default"}`;
}

export function getLocalBeneficiaries(companyId?: string): LocalBeneficiary[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(storageKey(companyId)) ?? "[]"
    );
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is LocalBeneficiary =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.accountName === "string" &&
        typeof item.accountNumber === "string" &&
        typeof item.bankName === "string" &&
        typeof item.currency === "string" &&
        item.status === "APPROVED"
    );
  } catch {
    return [];
  }
}

export function saveLocalBeneficiaries(
  companyId: string | undefined,
  beneficiaries: LocalBeneficiary[]
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      storageKey(companyId),
      JSON.stringify(beneficiaries)
    );
  } catch {
    // The active page state still works if browser storage is unavailable.
  }
}
