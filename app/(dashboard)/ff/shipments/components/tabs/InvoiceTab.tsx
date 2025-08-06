"use client";

import { CreditCard, FileText, Receipt } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TimelineItem } from "../common/TimelineItem";
import {
  BaseShipment,
  TimelineItemType,
} from "@/app/(dashboard)/ff/shipments/types";
import {
  MakePaymentModal,
  RecordPaymentModal,
} from "@/app/(dashboard)/ff/shipments/modals/PaymentModal";

interface PaymentFormData {
  paymentType?: string;
  amountPaid?: string;
  email?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  rememberMe?: boolean;
}

interface InvoiceTabProps {
  shipment: BaseShipment;
  timelineData: TimelineItemType[];
  onRecordPayment: (data: PaymentFormData) => void;
  onMakePayment: (data: PaymentFormData) => void;
  onViewQuoteDetails: () => void;
}

export default function InvoiceTab({
  shipment,
  timelineData,
  onRecordPayment,
  onMakePayment,
  onViewQuoteDetails,
}: InvoiceTabProps) {
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [isMakePaymentOpen, setIsMakePaymentOpen] = useState(false);

  // Calculate invoice details from shipment data
  const calculateInvoiceServices = () => {
    const baseFreight = 2500;
    const documentation = 150;
    const insurance = shipment.insurance ? 300 : 0;
    const customs = shipment.shipment_type === "Import" ? 200 : 0;

    return [
      {
        name: "Freight Charges",
        amount: `$${baseFreight.toLocaleString()}.00`,
      },
      { name: "Documentation Fee", amount: `$${documentation}.00` },
      ...(insurance > 0
        ? [{ name: "Insurance Premium", amount: `$${insurance}.00` }]
        : []),
      ...(customs > 0
        ? [{ name: "Customs Clearance", amount: `$${customs}.00` }]
        : []),
    ];
  };

  const services = calculateInvoiceServices();
  const totalAmount = services.reduce((sum, service) => {
    return sum + parseFloat(service.amount.replace(/[$,]/g, ""));
  }, 0);

  const handleRecordPayment = (data: PaymentFormData) => {
    onRecordPayment(data);
    setIsRecordPaymentOpen(false);
  };

  const handleMakePayment = (data: PaymentFormData) => {
    onMakePayment(data);
    setIsMakePaymentOpen(false);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Invoice Details - 2/3 width */}
      <div className="lg:col-span-2">
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#8BC5E326]">
            <CardTitle className="flex items-center gap-2 text-[#464255]">
              <FileText className="h-5 w-5" />
              Invoice Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {/* Invoice Header */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium text-[#969ba0]">Bill To</h3>
                <div className="mt-2">
                  <p className="font-semibold text-[#1e1e1e]">
                    {shipment.bco_name}
                  </p>
                  <p className="text-sm text-[#464255]">{shipment.bco_email}</p>
                  <p className="text-sm text-[#464255]">
                    Consignee: {shipment.consignee_number}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <h3 className="text-sm font-medium text-[#969ba0]">
                  Invoice Details
                </h3>
                <div className="mt-2">
                  <p className="font-semibold text-[#1e1e1e]">
                    INV-{shipment.bl_number}
                  </p>
                  <p className="text-sm text-[#464255]">
                    Date: {new Date().toLocaleDateString()}
                  </p>
                  <p className="text-sm text-[#464255]">
                    Due:{" "}
                    {new Date(
                      Date.now() + 30 * 24 * 60 * 60 * 1000
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <Separator className="bg-[#e1e5ea]" />

            {/* Shipment Summary */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-[#1e1e1e]">
                {shipment.shipment_type} Shipment - {shipment.commodity_name}
              </h3>
              <div className="rounded-lg bg-[#f8f9fa] p-4">
                <p className="text-sm text-[#464255]">
                  {shipment.cargo_description}
                </p>
                <div className="mt-2 flex gap-4 text-xs text-[#969ba0]">
                  <span>
                    Weight: {shipment.total_cargo_weight}{" "}
                    {shipment.cargo_weight_measurement}
                  </span>
                  <span>•</span>
                  <span>Quantity: {shipment.cargo_quantity} units</span>
                  <span>•</span>
                  <span>Mode: {shipment.shipment_mode}</span>
                </div>
              </div>
            </div>

            <Separator className="bg-[#e1e5ea]" />

            {/* Services Table */}
            <div>
              <div className="mb-4 flex items-center justify-between rounded-lg bg-[#f3f2f7] p-4">
                <span className="font-semibold text-[#464255]">SERVICE</span>
                <span className="font-semibold text-[#464255]">AMOUNT</span>
              </div>

              <div className="space-y-3">
                {services.map((service, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between border-b border-[#e1e5ea] py-3"
                  >
                    <span className="text-[#464255]">{service.name}</span>
                    <span className="font-semibold text-[#1e1e1e]">
                      {service.amount}
                    </span>
                  </div>
                ))}

                {/* Total */}
                <div className="flex items-center justify-between border-t-2 border-[#1e1e1e] pt-4">
                  <span className="text-lg font-bold text-[#1e1e1e]">
                    TOTAL
                  </span>
                  <span className="text-xl font-bold text-[#1e1e1e]">
                    ${totalAmount.toLocaleString()}.00
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Actions */}
            <div className="flex flex-col gap-3 pt-6 sm:flex-row sm:justify-center">
              <Button
                onClick={() => setIsRecordPaymentOpen(true)}
                className="bg-[#1e1e1e] px-8 text-white hover:bg-[#333]"
              >
                <Receipt className="mr-2 h-4 w-4" />
                RECORD PAYMENT
              </Button>
              <Button
                onClick={() => setIsMakePaymentOpen(true)}
                className="bg-[#8bc5e3] px-8 text-white hover:bg-[#7ab5d3]"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                MAKE PAYMENT
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quote Timeline - 1/3 width */}
      <div className="lg:col-span-1">
        <Card className="border-[#e1e5ea]">
          <CardHeader className="bg-[#8BC5E326]">
            <CardTitle className="text-[#464255]">Quote Timeline</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute bottom-0 left-3 top-3 w-0.5 bg-[#e1e5ea]" />

              {/* Timeline Items */}
              <div className="space-y-1">
                {timelineData.map((item, index) => (
                  <TimelineItem
                    key={index}
                    title={item.title ?? "Timeline Event"}
                    time={item.time}
                    active={item.active ?? false}
                    hasAction={item.hasAction ?? false}
                    isLast={index === timelineData.length - 1}
                    onActionClick={
                      item.hasAction ? onViewQuoteDetails : undefined
                    }
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Modals */}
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
