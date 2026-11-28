"use client";

import { useRef } from "react";
import { File, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  label: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  className?: string;
}

export default function FileUpload({
  label,
  file,
  onFileChange,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelectClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    onFileChange(selectedFile);
    // Reset input value to allow selecting the same file again
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleRemoveFile = () => {
    onFileChange(null);
  };

  if (file) {
    // File selected state
    return (
      <div
        className={cn(
          "rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 p-0",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <File className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{file.name}</p>
              <p className="text-sm text-gray-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRemoveFile}
            className="text-gray-400 hover:text-red-500"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  // File upload state
  return (
    <div
      className={cn(
        "rounded-lg border-2 border-dashed border-gray-300 bg-white",
        className
      )}
    >
      <div className="px-2 py-3">
        <div className="text-center">
          <Upload className="mx-auto mb-4 h-12 w-12 text-gray-400" />
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900">Please select</p>
            <p className="text-xs text-gray-500">
              Supported file types: PDF, DOC, DOCX, JPG, PNG (Max size: 10MB)
            </p>
          </div>
          <Button
            onClick={handleSelectClick}
            className="mt-6 rounded-lg bg-primary px-8 py-2.5 font-medium text-white hover:bg-primary/90"
          >
            SELECT
          </Button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        onChange={handleFileChange}
      />
    </div>
  );
}
