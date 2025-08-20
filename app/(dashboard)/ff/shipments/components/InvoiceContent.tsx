"use client";

import { FileText } from "lucide-react";
import { useState } from "react";
import { ShipmentData, TimelineItemType } from "../types";
import { MakePaymentModal, RecordPaymentModal } from "../modals/PaymentModal";
import { TimelineItem } from "@/app/(dashboard)/ff/shipments/components/common/TimelineItem";

// Import the PaymentFormData type from PaymentModal
interface PaymentFormData {
  paymentType?: string;
  amountPaid?: string;
  email?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  rememberMe?: boolean;
}

interface InvoiceContentProps {
  data: ShipmentData;
  timelineData: TimelineItemType[];
  onRecordPayment: () => void;
  onMakePayment: () => void;
  onViewQuoteDetails: () => void;
}

export function InvoiceContent({
  data,
  timelineData,
  onRecordPayment,
  onMakePayment,
  onViewQuoteDetails,
}: InvoiceContentProps) {
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [isMakePaymentOpen, setIsMakePaymentOpen] = useState(false);

  const handleRecordPayment = (data: PaymentFormData) => {
    console.log("Record payment:", data);
    onRecordPayment();
  };

  const handleMakePayment = (data: PaymentFormData) => {
    console.log("Make payment:", data);
    onMakePayment();
  };

  return (
    <div className="flex gap-8">
      <div className="flex-1 bg-[#8BC5E326] p-6">
        <div className="mb-6 flex items-center gap-2">
          <FileText size={18} className="text-[#464255]" />
          <span className="font-medium text-[#464255]">Invoice Info</span>
        </div>

        <div className="mb-6">
          <div className="mb-1 text-sm text-[#969ba0]">Recipient</div>
          <div className="text-lg font-semibold text-[#1e1e1e]">
            {data.recipient}
          </div>
        </div>

        <div className="mb-4 border-b border-[#e1e5ea] pb-4">
          <h3 className="mb-1 text-lg font-semibold text-[#1e1e1e]">
            {data.importDetails}
          </h3>
        </div>

        <div className="mb-4 flex justify-between">
          <div className="mb-1 text-sm text-[#969ba0]">Insurance Policy</div>
          <div className="text-sm text-[#969ba0]">Invoice ID</div>
        </div>

        <div className="mb-4 flex justify-between">
          <div className="text-lg font-semibold text-[#1e1e1e]">
            {data.insurancePolicy}
          </div>
          <div className="font-semibold text-[#1e1e1e]">{data.invoiceId}</div>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-md bg-[#f3f2f7] p-4">
          <div className="font-medium text-[#464255]">SERVICE</div>
          <div className="font-medium text-[#464255]">AMOUNT</div>
        </div>

        {data.services.map((service, index) => (
          <div
            key={index}
            className="flex items-center justify-between border-b border-[#e1e5ea] py-4"
          >
            <div className="text-[#464255]">{service.name}</div>
            <div className="font-semibold text-[#1e1e1e]">{service.amount}</div>
          </div>
        ))}

        <div className="mt-6 flex justify-center gap-4">
          <button
            className="rounded-md bg-[#1e1e1e] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#333]"
            onClick={() => setIsRecordPaymentOpen(true)}
          >
            RECORD A PAYMENT
          </button>
          <button
            className="rounded-md bg-[#a5c4d4] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#8bc5e3]"
            onClick={() => setIsMakePaymentOpen(true)}
          >
            MAKE A PAYMENT
          </button>
        </div>
      </div>

      {/* Quote Timeline - Only shown for Invoices tab */}
      <div className="w-80 border-l border-[#e1e5ea] bg-[#8BC5E326]">
        <div className="p-6">
          <h3 className="mb-6 text-lg font-bold text-[#1e1e1e]">
            Quote Timeline
          </h3>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute bottom-0 left-3 top-3 w-0.5 bg-[#e1e5ea]"></div>

            {/* Timeline Items */}
            {timelineData.map((item, index) => (
              <TimelineItem
                key={index}
                title={item.title ?? ""}
                time={item.time}
                active={item.active ?? false}
                hasAction={item.hasAction ?? false}
                isLast={item.isLast ?? false}
                onActionClick={item.hasAction ? onViewQuoteDetails : undefined}
              />
            ))}
          </div>
        </div>
      </div>
      <RecordPaymentModal
        isOpen={isRecordPaymentOpen}
        onClose={() => setIsRecordPaymentOpen(false)}
        onSubmit={handleRecordPayment}
      />

      <MakePaymentModal
        isOpen={isMakePaymentOpen}
        onClose={() => setIsMakePaymentOpen(false)}
        onSubmit={handleMakePayment}
      />
    </div>
  );
}
