import Image from "next/image";
import { requestData, messageData } from "./requestData";
import { requestsData } from "@/data/requestsData";
import StarRating from "./StarRating";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

export const Requests = () => {
  return (
    <div className="text-[#323F4B] space-y-4">
      <Table>
        {/* <TableCaption>A list of your recent invoices.</TableCaption> */}
        <TableHeader>
          <TableRow>
            <TableHead className="flex items-center p-2">
              <Checkbox />
            </TableHead>
            <TableHead className="p-2">Date Sent</TableHead>
            <TableHead className="p-2">Origin Port</TableHead>
            <TableHead className="p-2">Destination Port</TableHead>
            <TableHead className="p-2">Requester</TableHead>
            <TableHead className="p-2">Commodity</TableHead>
            <TableHead className="p-2">Shipment Type/Mode</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requestsData.map((requestData) => (
            <TableRow key={requestData.id}>
              <TableCell className="font-medium">
                <Checkbox />
              </TableCell>
              <TableCell>{requestData.dateSent}</TableCell>
              <TableCell>{requestData.originPort}</TableCell>
              <TableCell className="">{requestData.destinationPort}</TableCell>
              <TableCell className="">{requestData.requester}</TableCell>
              <TableCell className="">{requestData.commodity}</TableCell>
              <TableCell className="space-x-2">
                <Badge
                  variant={
                    requestData.shipmentType.toLowerCase() === "import"
                      ? "success"
                      : "destructive"
                  }
                >
                  {requestData.shipmentType}
                </Badge>
                <Badge variant="shipmentMode">{requestData.shipmentMode}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export const Messages = () => {
  return (
    <div className="text-[#323F4B] space-y-4">
      <h3 className="font-semibold">Messages</h3>
      {messageData.map(({ id, name, message, time, status, avatar }) => (
        <div
          key={id}
          className="flex items-center p-2 space-x-2 hover:bg-[#F5F7FA] rounded-md transition-all cursor-pointer"
        >
          <div className="relative">
            {status === "unread" && (
              <div className="absolute top-4 -left-3 bg-[#BA2525] w-2 h-2 rounded-full"></div>
            )}
            <div className="w-10 h-10 rounded-full overflow-hidden shadow-sm">
              <Image
                src={avatar}
                alt={name}
                width={30}
                height={30}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-1 w-full">
            <div className="flex items-center justify-between">
              <h6 className="text-sm text-[#1F2933] font-medium">{name}</h6>
              <p className="text-xs font-normal text-[#7B8794]">{time}</p>
            </div>
            <p
              className={`text-xs ${
                status === "unread"
                  ? "text-[#52606D] font-semibold"
                  : "font-normal text-[#7B8794]"
              }`}
            >
              {message.length > 30 ? message.substring(0, 30) + "..." : message}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
