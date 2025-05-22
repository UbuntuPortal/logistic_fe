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

const RequestsTable = () => {
  return (
    <div className="text-[#323F4B] space-y-4">
      <Table>
        <TableCaption className="sr-only">
          A list of all request made.
        </TableCaption>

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
export default RequestsTable;
