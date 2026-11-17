"use client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Download,
  MoreHorizontal,
  Eye,
  // Check,
  X,
  MessageCircle,
  FileText,
  Calendar,
  User,
  Cable,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import type { RequestData } from "@/hooks/useRequests";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

interface DocumentRequestCardProps {
  request: RequestData;
  onView?: (id: string) => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onMessage?: (id: string) => void;
  onApplyWorkflow?: (id: string) => void;
}

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export function DocumentRequestCard({
  request,
  onView,
  onApplyWorkflow,
  // onAccept,
  onReject,
}: DocumentRequestCardProps) {
  const router = useRouter();

  const handleMessage = (bcoEmail: string) => {
    router.push(`/ff/chat_dev?email=${encodeURIComponent(bcoEmail)}`);
  };

  return (
    <Card className="relative overflow-hidden border-0 shadow-sm">
      <div className="flex items-start justify-between p-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>
              {request.created_at
                ? new Date(request.created_at).toLocaleDateString()
                : "Unknown date"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="h-4 w-4" />
            <span>{request.bco_name || "Unknown client"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {request.status && (
              <Badge className={cn("text-xs", statusStyles[request.status])}>
                {request.status.replace("-", " ")}
              </Badge>
            )}
            {request.service_type && (
              <Badge variant="secondary" className="text-xs uppercase">
                {request.service_type}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-2 max-sm:hidden">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onView?.(request.id)}
            >
              <Eye className="mr-2 h-4 w-4" /> View
            </Button>
            {/* {onAccept && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onAccept?.(request.id)}
              >
                <Check className="mr-2 h-4 w-4" /> Accept
              </Button>
            )} */}
            {/* {onReject && (
              <Button size="sm" variant="destructive" onClick={() => onReject?.(request.id)}>
              <X className="mr-2 h-4 w-4" /> Reject
              </Button>
              )} */}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView?.(request.id)}>
                <Eye className="mr-2 h-4 w-4" /> View
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMessage(request.bco_email)}
              >
                <MessageCircle className="mr-2 h-4 w-4" /> Message
              </DropdownMenuItem>
              {onApplyWorkflow && (
                <DropdownMenuItem onClick={() => onView?.(request.id)}>
                  <Cable className="mr-2 h-4 w-4" />
                  Apply Workflow
                </DropdownMenuItem>
              )}
              {/* {onAccept && (
                <DropdownMenuItem onClick={() => onAccept?.(request.id)}>
                  <Check className="mr-2 h-4 w-4" /> Accept
                </DropdownMenuItem>
              )} */}
              {onReject && (
                <DropdownMenuItem
                  onClick={() => onReject?.(request.id)}
                  className="text-red-600"
                >
                  <X className="mr-2 h-4 w-4" /> Reject
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Download Documents Desktop View */}
      <div className="hidden gap-3 border-t p-3 sm:grid-cols-3 md:grid">
        {request.credential_invoice && (
          <a
            href={request.credential_invoice}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-md border p-3 hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-gray-500" />
              <span className="text-sm">Commercial Invoice</span>
            </div>
            <Download className="h-4 w-4 text-gray-500" />
          </a>
        )}
        {request.packing_list && (
          <a
            href={request.packing_list}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-md border p-3 hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-gray-500" />
              <span className="text-sm">Packing List</span>
            </div>
            <Download className="h-4 w-4 text-gray-500" />
          </a>
        )}
        {request.bill_of_landing && (
          <a
            href={request.bill_of_landing}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-md border p-3 hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-gray-500" />
              <span className="text-sm">Bill of Lading</span>
            </div>
            <Download className="h-4 w-4 text-gray-500" />
          </a>
        )}
        {!request.credential_invoice &&
          !request.packing_list &&
          !request.bill_of_landing && (
            <div className="rounded-md border p-4 text-sm text-gray-500">
              No documents provided
            </div>
          )}
      </div>

      {/* Download Documents Mobile View */}
      <Accordion type="single" collapsible className="md:hidden">
        <AccordionItem value="item-1">
          <AccordionTrigger className="p-3">
            Download Documents
          </AccordionTrigger>
          <AccordionContent className="grid gap-3 border-t p-3">
            {request.credential_invoice && (
              <a
                href={request.credential_invoice}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-md border p-3 hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">Commercial Invoice</span>
                </div>
                <Download className="h-4 w-4 text-gray-500" />
              </a>
            )}
            {request.packing_list && (
              <a
                href={request.packing_list}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-md border p-3 hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">Packing List</span>
                </div>
                <Download className="h-4 w-4 text-gray-500" />
              </a>
            )}
            {request.bill_of_landing && (
              <a
                href={request.bill_of_landing}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-md border p-3 hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">Bill of Lading</span>
                </div>
                <Download className="h-4 w-4 text-gray-500" />
              </a>
            )}
            {!request.credential_invoice &&
              !request.packing_list &&
              !request.bill_of_landing && (
                <div className="rounded-md border p-4 text-sm text-gray-500">
                  No documents provided
                </div>
              )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
