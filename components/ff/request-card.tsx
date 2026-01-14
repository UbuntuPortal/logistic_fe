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
  Calendar,
  MapPin,
  Package,
  Ship,
  MoreHorizontal,
  Eye,
  Edit,
  Trash,
  ArrowRight,
  // Check,
  X,
  MessageCircle,
  Cable,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "../ui/scroll-area";

import type { RequestData } from "@/hooks/useRequests";
import { useStartConversation } from "@/lib/api/hooks/useChat";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface RequestCardProps {
  request: RequestData;
  onView?: (id: string) => void;
  onApplyWorkflow?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onAssign?: (id: string) => void;
  className?: string;
}

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  accepted: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  workflow: "bg-blue-100 text-blue-700 border-blue-200",
  // "in-progress": "bg-blue-100 text-blue-800 border-blue-200",
};

const priorityStyles = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-orange-100 text-orange-600",
  high: "bg-red-100 text-red-600",
};

export function RequestCard({
  request,
  onView,
  onApplyWorkflow,
  onEdit,
  onDelete,
  onAssign,
  // onAccept,
  onReject,
  className,
}: RequestCardProps) {
  const router = useRouter();
  const startConversation = useStartConversation();
  const [isMessaging, setIsMessaging] = useState(false);

  // Handle message click - start conversation and navigate to messaging page
  const handleMessage = async () => {
    if (!request.bco_email) return;

    setIsMessaging(true);
    try {
      const response = await startConversation.mutateAsync({
        email: request.bco_email,
      });
      // Navigate to messaging page with the chat_id from the response
      if (response?.chat_id) {
        router.push(`/ff/messaging?chatId=${response.chat_id}`);
      }
    } catch (error) {
      console.error("Failed to start conversation:", error);
    } finally {
      setIsMessaging(false);
    }
  };

  const priority =
    request.service_type === "air_shipping"
      ? "high"
      : request.service_type === "sea_shipping"
        ? "medium"
        : "low";
  return (
    <Card
      className={cn(
        "p-4 transition-all duration-200 hover:shadow-md",
        className
      )}
    >
      <ScrollArea>
        {" "}
        {/* Header */}
        <div className="mb-2 flex items-start justify-between">
          <div className="flex-1">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="font-semibold text-gray-900">
                {request.shipper || "N/A"}
              </h3>
              {priority && (
                <Badge
                  variant="outline"
                  className={cn("text-xs", priorityStyles[priority])}
                >
                  {priority}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Calendar className="h-3 w-3" />
              {request.created_at
                ? new Date(request.created_at).toLocaleDateString()
                : "N/A"}
            </div>
          </div>

          {request.status && (
            <Badge className={cn("text-xs", statusStyles[request.status])}>
              {request.status.replace("-", " ")}
            </Badge>
          )}
        </div>
        {/* Route */}
        <div className="mb-2">
          <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-green-600" />
                <span className="font-medium text-gray-900">
                  {request.origin_port || "N/A"}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500">Origin</p>
            </div>

            <ArrowRight className="h-4 w-4 flex-shrink-0 text-gray-400" />

            <div className="flex-1 text-right">
              <div className="flex items-center justify-end gap-2 text-sm">
                <span className="font-medium text-gray-900">
                  {request.destination_port || "N/A"}
                </span>
                <MapPin className="h-4 w-4 text-red-600" />
              </div>
              <p className="mt-1 text-xs text-gray-500">Destination</p>
            </div>
          </div>
        </div>
        {/* Details */}
        <div className="mb-2 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Package className="h-4 w-4 text-gray-400" />
            <div>
              <p className="font-medium text-gray-900">
                {request.commodity_name || "N/A"}
              </p>
              <p className="text-xs text-gray-500">Commodity</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Ship className="h-4 w-4 text-gray-400" />
            <div>
              <p className="font-medium text-gray-900">
                {request.shipment_mode || "N/A"}
              </p>
              <p className="text-xs text-gray-500">Mode</p>
            </div>
          </div>
        </div>
        {request.cargo_value && (
          <div className="mb-2 rounded-lg bg-blue-50 p-2">
            <p className="text-sm font-semibold text-blue-900">
              ${request.cargo_value}
            </p>
            <p className="text-xs text-blue-600">Estimated Value</p>
          </div>
        )}
        {/* Actions */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-2">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView?.(request.id)}
              className="flex items-center gap-1"
            >
              <Eye className="h-3 w-3" />
              View
            </Button>
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit?.(request.id)}
                className="flex items-center gap-1"
              >
                <Edit className="h-3 w-3" />
                Edit
              </Button>
            )}

            {/* {onAccept && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAccept?.(request.id)}
                className="flex items-center gap-1"
              >
                <Check className="h-3 w-3" />
                Accept
              </Button>
            )} */}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">More actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView?.(request.id)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>

              <DropdownMenuItem onClick={handleMessage} disabled={isMessaging}>
                {isMessaging ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <MessageCircle className="mr-2 h-4 w-4" />
                )}
                {isMessaging ? "Starting..." : "Message"}
              </DropdownMenuItem>

              {onApplyWorkflow && (
                <DropdownMenuItem onClick={() => onView?.(request.id)}>
                  <Cable className="mr-2 h-4 w-4" />
                  Apply Workflow
                </DropdownMenuItem>
              )}

              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit?.(request.id)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Request
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete?.(request.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete Request
                </DropdownMenuItem>
              )}

              {/* {onAccept && (
                <DropdownMenuItem onClick={() => onAccept?.(request.id)}>
                  <Check className="mr-2 h-4 w-4" />
                  Accept Request
                </DropdownMenuItem>
              )} */}

              {onReject && (
                <DropdownMenuItem
                  onClick={() => onReject?.(request.id)}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700"
                >
                  <X className="mr-2 h-4 w-4 text-red-600" />
                  Reject Request
                </DropdownMenuItem>
              )}

              {onAssign && (
                <DropdownMenuItem onClick={() => onAssign?.(request.id)}>
                  <Ship className="mr-2 h-4 w-4" />
                  Assign to Shipment
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </ScrollArea>
    </Card>
  );
}
