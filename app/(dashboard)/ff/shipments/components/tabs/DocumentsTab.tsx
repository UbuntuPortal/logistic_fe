"use client";

import { Download, Eye, FileText, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BaseShipment } from "@/app/(dashboard)/ff/shipments/types";

interface DocumentItem {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
  status: "verified" | "pending" | "rejected";
  category: "required" | "optional";
}

interface DocumentsTabProps {
  shipment: BaseShipment;
}

export default function DocumentsTab({ shipment }: DocumentsTabProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentTitle, setDocumentTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  // Generate document list based on shipment data
  const getShipmentDocuments = (): DocumentItem[] => {
    const baseDocuments = [
      {
        id: "1",
        name: "Commercial_Invoice.pdf",
        type: "Commercial Invoice",
        size: "2.4 MB",
        uploadDate: shipment.created_at || new Date().toISOString(),
        status: "verified" as const,
        category: "required" as const,
      },
      {
        id: "2",
        name: "Packing_List.pdf",
        type: "Packing List",
        size: "1.8 MB",
        uploadDate: shipment.created_at || new Date().toISOString(),
        status: "verified" as const,
        category: "required" as const,
      },
      {
        id: "3",
        name: `BL_${shipment.bl_number}.pdf`,
        type: "Bill of Lading",
        size: "3.2 MB",
        uploadDate: shipment.created_at || new Date().toISOString(),
        status: "pending" as const,
        category: "required" as const,
      },
    ];

    // Add insurance documents if insurance is enabled
    if (shipment.insurance) {
      baseDocuments.push({
        id: "4",
        name: "Insurance_Certificate.pdf",
        type: "Insurance Certificate",
        size: "1.1 MB",
        uploadDate: shipment.created_at || new Date().toISOString(),
        status: "verified" as const,
        category: "required" as const,
      });
    }

    return baseDocuments;
  };

  const documents = getShipmentDocuments();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-generate title based on filename
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      setDocumentTitle(nameWithoutExt.replace(/[_-]/g, " "));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // In real app, this would call shipmentApi.uploadDocument()
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate upload

      // Reset form
      setSelectedFile(null);
      setDocumentTitle("");

      // Show success message
      alert("Document uploaded successfully!");
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-[#f2f5f3] text-[#81d17c]">Verified</Badge>;
      case "pending":
        return <Badge className="bg-[#fff8f3] text-[#fb5b01]">Pending</Badge>;
      case "rejected":
        return <Badge className="bg-[#fef2f2] text-[#ef4444]">Rejected</Badge>;
      default:
        return <Badge className="bg-[#f3f4f6] text-[#6b7280]">Unknown</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    return category === "required" ? (
      <Badge variant="outline" className="border-[#fb5b01] text-[#fb5b01]">
        Required
      </Badge>
    ) : (
      <Badge variant="outline" className="border-[#969ba0] text-[#969ba0]">
        Optional
      </Badge>
    );
  };

  const requiredDocs = documents.filter(doc => doc.category === "required");
  const optionalDocs = documents.filter(doc => doc.category === "optional");

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Documents List - 2/3 width */}
      <div className="space-y-6 lg:col-span-2">
        {/* Required Documents */}
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#8BC5E326]">
            <CardTitle className="flex items-center gap-2 text-[#464255]">
              <FileText className="h-5 w-5" />
              Required Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {requiredDocs.map(doc => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-lg border border-[#e1e5ea] p-4 hover:bg-[#8BC5E326]/30"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#8BC5E326]">
                      <FileText className="h-6 w-6 text-[#464255]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#1e1e1e]">
                          {doc.name}
                        </span>
                        {getCategoryBadge(doc.category)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[#969ba0]">
                        <span>{doc.type}</span>
                        <span>•</span>
                        <span>{doc.size}</span>
                        <span>•</span>
                        <span>
                          Uploaded:{" "}
                          {new Date(doc.uploadDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(doc.status)}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" />
                          View Document
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-[#fb5b01]">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Optional Documents */}
        {optionalDocs.length > 0 && (
          <Card className="border-[#e1e5ea]">
            <CardHeader className="bg-[#8BC5E326]">
              <CardTitle className="flex items-center gap-2 text-[#464255]">
                <FileText className="h-5 w-5" />
                Additional Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {optionalDocs.map(doc => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg border border-[#e1e5ea] p-4 hover:bg-[#8BC5E326]/30"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f2f5f3]">
                        <FileText className="h-6 w-6 text-[#81d17c]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#1e1e1e]">
                            {doc.name}
                          </span>
                          {getCategoryBadge(doc.category)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-[#969ba0]">
                          <span>{doc.type}</span>
                          <span>•</span>
                          <span>{doc.size}</span>
                          <span>•</span>
                          <span>
                            Uploaded:{" "}
                            {new Date(doc.uploadDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(doc.status)}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Document
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-[#fb5b01]">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Upload Document Panel - 1/3 width */}
      <div className="lg:col-span-1">
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#C0DBFB5E]">
            <CardTitle className="text-center text-[#1e1e1e]">
              Upload Document
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <p className="text-center text-sm text-[#464255]">
              Upload required documents or additional supporting files for this
              shipment.
            </p>

            {/* File Upload Area */}
            <div className="space-y-4">
              <div
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#8bc5e3] bg-[#8BC5E326] p-8 transition-colors hover:bg-[#8BC5E326]/50"
                onClick={() => document.getElementById("file-input")?.click()}
              >
                {selectedFile ? (
                  <div className="text-center">
                    <FileText className="mx-auto mb-2 h-12 w-12 text-[#464255]" />
                    <div className="font-semibold text-[#1e1e1e]">
                      {selectedFile.name}
                    </div>
                    <div className="text-sm text-[#969ba0]">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="mx-auto mb-2 h-12 w-12 text-[#8bc5e3]" />
                    <div className="font-semibold text-[#464255]">
                      Choose File
                    </div>
                    <div className="text-sm text-[#969ba0]">
                      PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                    </div>
                  </div>
                )}
              </div>

              <input
                id="file-input"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {/* Document Title Input */}
            <div className="space-y-2">
              <Label
                htmlFor="documentTitle"
                className="text-sm font-semibold text-[#1e1e1e]"
              >
                Document Title
                <span className="ml-1 text-xs font-normal text-[#969ba0]">
                  (Optional)
                </span>
              </Label>
              <Input
                id="documentTitle"
                type="text"
                placeholder="Enter document title"
                value={documentTitle}
                onChange={e => setDocumentTitle(e.target.value)}
                className="border-[#e1e5ea] focus:border-[#8bc5e3]"
              />
            </div>

            {/* Upload Button */}
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="w-full bg-[#8bc5e3] text-white hover:bg-[#7ab5d3] disabled:bg-[#e1e5ea] disabled:text-[#969ba0]"
            >
              {uploading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Uploading...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  <span>UPLOAD DOCUMENT</span>
                </div>
              )}
            </Button>

            {/* Document Requirements */}
            <div className="space-y-3 border-t border-[#e1e5ea] pt-6">
              <h4 className="font-semibold text-[#1e1e1e]">
                Document Requirements
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-[#fb5b01]" />
                  <span className="text-[#464255]">
                    Commercial Invoice (Required)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-[#fb5b01]" />
                  <span className="text-[#464255]">
                    Packing List (Required)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-[#fb5b01]" />
                  <span className="text-[#464255]">
                    Bill of Lading (Required)
                  </span>
                </div>
                {shipment.insurance && (
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-[#969ba0]" />
                    <span className="text-[#464255]">
                      Insurance Certificate (Optional)
                    </span>
                  </div>
                )}
                {shipment.shipment_type === "Import" && (
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-[#969ba0]" />
                    <span className="text-[#464255]">
                      Import License (Optional)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-2 border-t border-[#e1e5ea] pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-[#969ba0]">Total Documents:</span>
                <span className="font-medium text-[#464255]">
                  {documents.length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#969ba0]">Verified:</span>
                <span className="font-medium text-[#81d17c]">
                  {documents.filter(d => d.status === "verified").length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#969ba0]">Pending:</span>
                <span className="font-medium text-[#fb5b01]">
                  {documents.filter(d => d.status === "pending").length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
