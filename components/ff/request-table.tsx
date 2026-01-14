"use client";
import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Calendar,
  Edit,
  Eye,
  MapPin,
  MoreHorizontal,
  Trash,
  Package,
  Ship,
  User,
  Check,
  MessageCircle,
  X,
  Cable,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RequestData } from "@/hooks/useRequests";
import { useStartConversation } from "@/lib/api/hooks/useChat";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface RequestTableProps {
  requests: RequestData[];
  onView?: (id: string) => void;
  onApplyWorkflow?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onAssign?: (id: string) => void;
}

// const statusStyles = {
//   pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
//   approved: "bg-green-100 text-green-800 border-green-200",
//   rejected: "bg-red-100 text-red-800 border-red-200",
//   "in-progress": "bg-blue-100 text-blue-800 border-blue-200",
// };

export function RequestTable({
  requests,
  onView,
  onApplyWorkflow,
  onEdit,
  onDelete,
  onAssign,
  onAccept, // Uncomment if you want to handle assign action
  onReject,
}: RequestTableProps) {
  const router = useRouter();
  const startConversation = useStartConversation();
  const [messagingRequestId, setMessagingRequestId] = useState<string | null>(
    null
  );

  // Handle message click - start conversation and navigate to messaging page
  const handleMessage = async (request: RequestData) => {
    if (!request.bco_email) return;

    setMessagingRequestId(request.id);
    try {
      const response = await startConversation.mutateAsync({
        email: request.bco_email,
      });
      // Navigate to messaging page with the chat_id from the response
      if (response?.chat_id) {
        router.push(`/ff/chat_test?chatId=${response.chat_id}`);
      }
    } catch (error) {
      console.error("Failed to start conversation:", error);
    } finally {
      setMessagingRequestId(null);
    }
  };

  const RequestActions = ({ request }: { request: RequestData }) => (
    <div className="flex justify-end gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onView?.(request.id)}
        className="h-8 w-8 p-0"
      >
        <Eye className="h-4 w-4" />
        <span className="sr-only">View</span>
      </Button>
      {onEdit && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit?.(request.id)}
          className="h-8 w-8 p-0"
        >
          <Edit className="h-4 w-4" />
          <span className="sr-only">Edit</span>
        </Button>
      )}
      {onAccept && request.status === "workflow" && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onAccept?.(request.id)}
          className="h-8 w-8 p-0 hover:bg-green-200 focus:bg-green-200 active:bg-green-200 disabled:pointer-events-none disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          <span className="sr-only">Accept</span>
        </Button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Actions</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onView?.(request.id)}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>
          {onEdit && (
            <DropdownMenuItem onClick={() => onEdit?.(request.id)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Request
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onClick={() => handleMessage(request)}
            disabled={messagingRequestId === request.id}
          >
            {messagingRequestId === request.id ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <MessageCircle className="mr-2 h-4 w-4" />
            )}
            {messagingRequestId === request.id ? "Starting..." : "Message"}
          </DropdownMenuItem>
          {request.status !== "workflow" && onApplyWorkflow && (
            <DropdownMenuItem onClick={() => onApplyWorkflow?.(request.id)}>
              <Cable className="mr-2 h-4 w-4" />
              Apply Workflow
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
          {onAccept && request.status === "workflow" && (
            <DropdownMenuItem onClick={() => onAccept?.(request.id)}>
              <Check className="mr-2 h-4 w-4" />
              Accept Request
            </DropdownMenuItem>
          )}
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
  );

  return (
    <div className="rounded-lg border bg-white">
      <ScrollArea className="h-[600px]">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-semibold">Date Sent</TableHead>
              <TableHead className="font-semibold">Route</TableHead>
              <TableHead className="font-semibold">Requester</TableHead>
              <TableHead className="font-semibold">Commodity</TableHead>
              <TableHead className="font-semibold">Mode</TableHead>
              {/* <TableHead className="font-semibold">Status</TableHead> */}
              <TableHead className="text-right font-semibold">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.length > 0 ? (
              requests.map(request => (
                <TableRow
                  key={request.id}
                  className={cn(
                    "hover:bg-gray-50",
                    request.status === "rejected" &&
                      "bg-red-50 hover:bg-red-100"
                  )}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <div className="font-medium">
                          {request.created_at
                            ? new Date(request.created_at).toLocaleDateString()
                            : "N/A"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {request.created_at
                            ? new Date(request.created_at).toLocaleDateString(
                                "en-US",
                                {
                                  weekday: "short",
                                }
                              )
                            : ""}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-3 w-3 text-green-600" />
                        <span className="font-medium">
                          {request.origin_port || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-3 w-3 text-red-600" />
                        <span className="font-medium">
                          {request.destination_port || "N/A"}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">
                        {request.shipper || "N/A"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-gray-400" />
                      <span>{request.commodity_name || "N/A"}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Ship className="h-4 w-4 text-gray-400" />
                      <span>{request.shipment_mode || "N/A"}</span>
                    </div>
                  </TableCell>

                  {/* <TableCell>
                    {request.status && (
                      <Badge
                        className={cn("text-xs", statusStyles[request.status])}
                      >
                        {request.status.replace("-", " ")}
                      </Badge>
                    )}
                  </TableCell> */}

                  <TableCell className="text-right">
                    <RequestActions request={request} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-500">
                    <Package className="h-8 w-8" />
                    <p>No requests found</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
