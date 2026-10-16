"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import FilePicker from "@/components/shared/FilePicker";

export type SelectedFiles = {
  credentialInvoice: File | null;
  packingList: File | null;
  billOfLading: File | null;
};

interface UploadDocumentsStepProps {
  data: SelectedFiles;
  onDataChange: (data: SelectedFiles) => void;
  onManualInput?: () => void;
}

export default function UploadDocumentsStep({
  data,
  onDataChange,
  onManualInput,
}: UploadDocumentsStepProps) {
  const [hasSelectedFiles, setHasSelectedFiles] = useState(false);

  useEffect(() => {
    const hasFiles =
      data.credentialInvoice !== null ||
      data.packingList !== null ||
      data.billOfLading !== null;

    // // Check if ALL three documents are uploaded (required for document flow)
    // const hasAllDocuments =
    //   data.credentialInvoice !== null &&
    //   data.packingList !== null &&
    //   data.billOfLading !== null;

    setHasSelectedFiles(hasFiles);
  }, [data]);

  const handleSingleFileChange = (
    fileType: keyof SelectedFiles,
    file: File | null
  ) => {
    const updatedData = {
      ...data,
      [fileType]: file,
    };
    onDataChange(updatedData);
  };

  // Enhanced file upload sections
  const uploadSections = [
    {
      key: "credentialInvoice" as keyof SelectedFiles,
      label: "Commercial Invoice",
      file: data.credentialInvoice,
    },
    {
      key: "packingList" as keyof SelectedFiles,
      label: "Packing List",
      file: data.packingList,
    },
    {
      key: "billOfLading" as keyof SelectedFiles,
      label: "Bill of Lading",
      file: data.billOfLading,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      {/* Enhanced Header */}
      <div className="mb-2 text-right">
        <Button
          variant="link"
          className="font-medium text-primary"
          onClick={onManualInput}
          type="button"
        >
          Don&apos;t have any document? Input Manually
        </Button>
      </div>

      {/* Upload Sections */}
      <div className="space-y-4">
        {uploadSections.map(section => (
          <div key={section.key} className="space-y-2">
            <h3 className="text-md font-semibold text-gray-900">
              {section.label}
            </h3>

            <FilePicker
              file={section.file}
              onFileChange={file => handleSingleFileChange(section.key, file)}
            />
          </div>
        ))}
      </div>

      {/* Summary section when files are selected */}
      {hasSelectedFiles && (
        <div
          className={`mt-12 rounded-lg border p-6 ${
            data.credentialInvoice && data.packingList && data.billOfLading
              ? "border-green-200 bg-green-50"
              : "border-orange-200 bg-orange-50"
          }`}
        >
          <div className="flex items-start space-x-3">
            <div
              className={`rounded-full p-1 ${
                data.credentialInvoice && data.packingList && data.billOfLading
                  ? "bg-green-100"
                  : "bg-orange-100"
              }`}
            >
              <FileText
                className={`h-4 w-4 ${
                  data.credentialInvoice &&
                  data.packingList &&
                  data.billOfLading
                    ? "text-green-600"
                    : "text-orange-600"
                }`}
              />
            </div>
            <div className="flex-1">
              <h4
                className={`mb-2 font-medium ${
                  data.credentialInvoice &&
                  data.packingList &&
                  data.billOfLading
                    ? "text-green-900"
                    : "text-orange-900"
                }`}
              >
                {data.credentialInvoice && data.packingList && data.billOfLading
                  ? "All Documents Uploaded ✓"
                  : "Documents Incomplete"}
              </h4>
              <div className="space-y-1">
                <p
                  className={`text-sm ${
                    data.credentialInvoice ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {data.credentialInvoice ? "✓" : "✗"} Commercial Invoice
                  {data.credentialInvoice && `: ${data.credentialInvoice.name}`}
                </p>
                <p
                  className={`text-sm ${
                    data.packingList ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {data.packingList ? "✓" : "✗"} Packing List
                  {data.packingList && `: ${data.packingList.name}`}
                </p>
                <p
                  className={`text-sm ${
                    data.billOfLading ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {data.billOfLading ? "✓" : "✗"} Bill of Lading
                  {data.billOfLading && `: ${data.billOfLading.name}`}
                </p>
              </div>
              <div
                className={`mt-3 rounded-md p-3 ${
                  data.credentialInvoice &&
                  data.packingList &&
                  data.billOfLading
                    ? "bg-blue-50"
                    : "bg-yellow-50"
                }`}
              >
                {data.credentialInvoice &&
                data.packingList &&
                data.billOfLading ? (
                  <>
                    <p className="text-sm font-medium text-blue-900">
                      🚀 Ready to proceed! You can now skip directly to Freight
                      Forwarder selection.
                    </p>
                    <p className="mt-1 text-xs text-blue-700">
                      Or use &quot;Input Manually&quot; above to fill in details
                      step by step.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium text-yellow-900">
                      ⚠️ To use document flow, please upload ALL three required
                      documents.
                    </p>
                    <p className="mt-1 text-xs text-yellow-700">
                      Otherwise, click &quot;Input Manually&quot; to enter
                      details step by step.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
