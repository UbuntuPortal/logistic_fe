"use client";
// Verification: company record, onboarding checklist and KYB documents.
//
// These are the real bank-side records. `fintech.status === "SUCCESS"` only
// means the SSO link succeeded — approval is decided by UATB and shown through
// the onboarding/Ver-to status fields, never inferred here.

import { useState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck, Upload } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useCompany,
  useKybDocuments,
  useOnboardingStatus,
  useUploadKybDocument,
  useVertoOnboardingStatus,
} from "@/hooks/useFintechData";
import {
  KYC_DOCUMENT_TYPES,
  type KycDocumentType,
} from "@/lib/fintech/apiTypes";
import { formatWalletDate, humanize } from "@/lib/fintech/format";
import {
  getWalletOnboardingState,
  type WalletOnboardingState,
} from "@/lib/fintech/onboarding";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { SectionError, Stat, StatusBadge } from "./walletUi";

function ChecklistItem({
  label,
  done,
  hint,
}: {
  label: string;
  done: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-3">
      <span
        aria-hidden
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
          done ? "bg-green-100 text-green-700" : "bg-slate-100 text-gray-500"
        }`}
      >
        {done ? "✓" : "•"}
      </span>
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        {hint && <p className="text-xs text-gray-500">{hint}</p>}
      </div>
    </div>
  );
}

export function VerificationPanel({
  onboardingState: stateOverride,
}: {
  onboardingState?: WalletOnboardingState;
} = {}) {
  const basePath = useLogisticsBasePath();
  const companyQuery = useCompany();
  const onboardingQuery = useOnboardingStatus();
  const vertoQuery = useVertoOnboardingStatus();
  const documentsQuery = useKybDocuments();
  const upload = useUploadKybDocument();

  const [documentType, setDocumentType] = useState<KycDocumentType>(
    "certificate_of_incorporation"
  );
  const [file, setFile] = useState<File | null>(null);

  const company = companyQuery.data;
  const onboarding = onboardingQuery.data;
  const documents = documentsQuery.data ?? [];
  const onboardingState =
    stateOverride ?? getWalletOnboardingState(onboarding, vertoQuery.data);
  const canUpload =
    onboardingState === "required" ||
    onboardingState === "in_progress" ||
    onboardingState === "rejected";

  const submitUpload = (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      toast.error("Choose a file to upload");
      return;
    }
    upload.mutate(
      { documentType, file },
      {
        onSuccess: () => {
          toast.success("Document uploaded");
          setFile(null);
        },
        onError: error => {
          toast.error("Upload failed", { description: error.message });
        },
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Verification
          </h2>
          <p className="text-sm text-gray-600">
            Business verification (KYB) with Ubuntu Africa Trade Bank.
          </p>
        </div>
        <Badge variant="outline">
          {onboardingState === "approved"
            ? "Approved"
            : onboardingState === "pending"
              ? "Pending review"
              : onboardingState === "rejected"
                ? "Action required"
                : onboardingState === "unknown"
                  ? "Status unavailable"
                  : "Onboarding"}
        </Badge>
      </div>

      {onboardingState === "pending" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Awaiting approval</CardTitle>
            <CardDescription>
              Your submission is with Ubuntu Africa Trade Bank for review.
              Wallet services will be enabled after the review is complete.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {onboardingState === "rejected" && (
        <Card className="border-amber-300">
          <CardHeader>
            <CardTitle className="text-base">Changes are required</CardTitle>
            <CardDescription>
              The bank did not approve the current submission. Upload corrected
              documents below and contact support if the bank requires another
              submission.
            </CardDescription>
            <Button variant="outline" className="w-fit" asChild>
              <Link href={`${basePath}/support`}>Contact support</Link>
            </Button>
          </CardHeader>
        </Card>
      )}

      {(onboardingState === "required" ||
        onboardingState === "in_progress") && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {onboardingState === "required"
                ? "Complete business verification"
                : "Continue business verification"}
            </CardTitle>
            <CardDescription>
              Review your company details and upload the required business
              documents below. Wallet services become available after UATB
              approves the submission.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Company</CardTitle>
          <CardDescription>
            The company record the bank is reviewing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {companyQuery.isLoading ? (
            <p className="text-sm text-gray-500">Loading company…</p>
          ) : companyQuery.isError || !company ? (
            <p className="text-sm text-gray-600">
              Company details aren&apos;t available in this wallet yet. Contact
              support to complete or correct your business profile.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Stat label="Legal name" value={company.legal_company_name} />
              <Stat
                label="Registration no."
                value={company.registration_number}
              />
              <Stat label="Industry" value={company.industry} />
              <Stat label="Contact person" value={company.contact_person} />
              <Stat label="Contact email" value={company.contact_email} />
              <Stat
                label="Updated"
                value={formatWalletDate(company.updated_at)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Onboarding</CardTitle>
            <CardDescription>
              Progress recorded by the bank&apos;s onboarding service.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {onboardingQuery.isLoading ? (
              <p className="text-sm text-gray-500">Loading status…</p>
            ) : onboardingQuery.isError || !onboarding ? (
              <p className="text-sm text-gray-600">
                Onboarding status isn&apos;t available right now.
              </p>
            ) : (
              <>
                <ChecklistItem
                  label="Company details"
                  done={onboarding.company_completed}
                />
                <ChecklistItem
                  label="Documents"
                  done={onboarding.documents_completed}
                />
                <ChecklistItem
                  label="Submitted for review"
                  done={onboarding.submitted}
                  hint={
                    onboarding.submitted_at
                      ? `Submitted ${formatWalletDate(onboarding.submitted_at)}`
                      : "Not submitted yet"
                  }
                />
                <p className="pt-1 text-xs text-gray-500">
                  Current step: {humanize(onboarding.current_step)}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bank company status</CardTitle>
            <CardDescription>
              Status returned by UATB&apos;s Ver-to integration.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {vertoQuery.isLoading && !vertoQuery.data ? (
              <p className="text-sm text-gray-500">Loading status…</p>
            ) : (vertoQuery.isError && !vertoQuery.data) || !vertoQuery.data ? (
              <p className="text-sm text-gray-600">
                Bank status isn&apos;t available right now.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">
                    Company status
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={vertoQuery.data.company_status} />
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">
                    Linked status
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={vertoQuery.data.linked_status} />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-wide text-gray-500">
                    Next step
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {humanize(vertoQuery.data.next_step)}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">KYB documents</CardTitle>
          <CardDescription>
            Certificate of incorporation, director ID, UBO declaration and trade
            licence.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {documentsQuery.isLoading ? (
            <p className="text-sm text-gray-500">Loading documents…</p>
          ) : documentsQuery.isError ? (
            <SectionError
              message="We couldn't load your documents."
              onRetry={() => void documentsQuery.refetch()}
            />
          ) : documents.length === 0 ? (
            <p className="text-sm text-gray-600">No documents uploaded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Uploaded</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map(document => (
                    <TableRow key={document.id}>
                      <TableCell>
                        {KYC_DOCUMENT_TYPES[document.document_type] ??
                          humanize(document.document_type)}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatWalletDate(document.uploaded_at)}
                      </TableCell>
                      <TableCell className="text-right text-sm text-gray-600">
                        Uploaded
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {canUpload && (
            <form
              onSubmit={submitUpload}
              className="flex flex-wrap items-end gap-3 border-t border-slate-200 pt-4"
            >
              <div className="min-w-56 space-y-2">
                <Label htmlFor="kyb-type">Document type</Label>
                <Select
                  value={documentType}
                  onValueChange={value =>
                    setDocumentType(value as KycDocumentType)
                  }
                >
                  <SelectTrigger id="kyb-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(KYC_DOCUMENT_TYPES) as KycDocumentType[]).map(
                      type => (
                        <SelectItem key={type} value={type}>
                          {KYC_DOCUMENT_TYPES[type]}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-56 space-y-2">
                <Label htmlFor="kyb-file">File</Label>
                <Input
                  id="kyb-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={event => setFile(event.target.files?.[0] ?? null)}
                />
              </div>
              <Button type="submit" disabled={upload.isPending || !file}>
                {upload.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Upload
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default VerificationPanel;
