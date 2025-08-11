"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import FileUpload from "@/components/bco/new-request/FileUpload";

export type SelectedFiles = {
  credentialInvoice: File | null;
  packingList: File | null;
  billOfLading: File | null;
};

interface UploadDocumentsStepProps {
  data: SelectedFiles;
  onDataChange: (data: SelectedFiles) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function UploadDocumentsStep({
  data,
  onDataChange,
  onValidationChange,
}: UploadDocumentsStepProps) {
  const [hasSelectedFiles, setHasSelectedFiles] = useState(false);

  useEffect(() => {
    const hasFiles =
      data.credentialInvoice !== null ||
      data.packingList !== null ||
      data.billOfLading !== null;

    setHasSelectedFiles(hasFiles);
    onValidationChange(hasFiles); // At least one file should be uploaded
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
        <Button variant="link" className="font-medium text-primary">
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

            <FileUpload
              label={section.label}
              file={section.file}
              onFileChange={file => handleSingleFileChange(section.key, file)}
            />
          </div>
        ))}
      </div>

      {/* Summary section when files are selected */}
      {hasSelectedFiles && (
        <div className="mt-12 rounded-lg border border-green-200 bg-green-50 p-6">
          <div className="flex items-start space-x-3">
            <div className="rounded-full bg-green-100 p-1">
              <FileText className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex-1">
              <h4 className="mb-2 font-medium text-green-900">
                Documents Selected
              </h4>
              <div className="space-y-1">
                {data.credentialInvoice && (
                  <p className="text-sm text-green-700">
                    ✓ Commercial Invoice: {data.credentialInvoice.name}
                  </p>
                )}
                {data.packingList && (
                  <p className="text-sm text-green-700">
                    ✓ Packing List: {data.packingList.name}
                  </p>
                )}
                {data.billOfLading && (
                  <p className="text-sm text-green-700">
                    ✓ Bill of Lading: {data.billOfLading.name}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
