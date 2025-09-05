"use client";

import { Info, Package } from "lucide-react";
import { BaseShipment } from "@/app/(dashboard)/ff/shipments/types";

interface OverviewTabProps {
  shipment: BaseShipment;
}

export default function OverviewTab({ shipment }: OverviewTabProps) {
  // Generate logistics steps based on shipment data
  const getLogisticsSteps = () => {
    const steps = [
      {
        name: "Shipment Created",
        description: "Shipment booking confirmed",
        status: "completed" as const,
        time: new Date(shipment.shipment_start_date).toLocaleDateString(),
      },
      {
        name: "Cargo Loaded",
        description: "Cargo loaded and secured",
        status:
          shipment.status === "Pending" ? "pending" : ("completed" as const),
        time: shipment.status !== "Pending" ? "Completed" : undefined,
      },
      {
        name: "In Transit",
        description: `${shipment.shipment_mode} transport in progress`,
        status:
          shipment.status === "In Transit"
            ? "in-progress"
            : shipment.status === "Delivered"
              ? "completed"
              : ("pending" as const),
        time:
          shipment.status === "In Transit"
            ? "Current"
            : shipment.status === "Delivered"
              ? "Completed"
              : undefined,
      },
      {
        name: "Delivered",
        description: "Cargo delivered to destination",
        status:
          shipment.status === "Delivered" ? "completed" : ("pending" as const),
        time:
          shipment.status === "Delivered"
            ? new Date(shipment.estimated_delivery).toLocaleDateString()
            : `ETA: ${new Date(shipment.estimated_delivery).toLocaleDateString()}`,
      },
    ];

    return steps;
  };

  const logisticsSteps = getLogisticsSteps();

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <div className="h-6 w-6 rounded-full bg-[#81d17c]" />;
      case "in-progress":
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8bc5e3]">
            <div className="h-3 w-3 animate-pulse rounded-full bg-white" />
          </div>
        );
      default:
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e1e5ea]">
            <div className="h-3 w-3 rounded-full bg-[#969ba0]" />
          </div>
        );
    }
  };

  const formatCurrency = (value: string | number) => {
    if (!value) return "N/A";
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(numValue);
  };

  // Calculate estimated cargo value based on weight and type
  const getEstimatedCargoValue = () => {
    const weight = parseFloat(shipment.total_cargo_weight || "0");
    // Rough estimation based on commodity type (this would come from API in real app)
    const baseRatePerKg = 10; // $10 per kg as example
    return weight * baseRatePerKg;
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Main Content - Commodity and Cargo Info */}
      <div className="lg:col-span-2">
        {/* Commodity Information */}
        <div className="mb-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#8BC5E326]">
              <Info className="h-5 w-5 text-[#464255]" />
            </div>
            <h3 className="text-xl font-semibold text-[#1e1e1e]">
              Commodity Information
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-[#969ba0]">
                Commodity/Package Name
              </p>
              <p className="text-xl font-semibold text-[#1e1e1e]">
                {shipment.commodity_name}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-[#969ba0]">
                Package Type
              </p>
              <p className="text-xl font-semibold text-[#1e1e1e]">
                {shipment.packaging || "Standard Packaging"}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-[#969ba0]">
                Total Weight
              </p>
              <p className="text-xl font-semibold text-[#1e1e1e]">
                {shipment.total_cargo_weight}{" "}
                {shipment.cargo_weight_measurement || "kg"}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-[#969ba0]">
                Quantity
              </p>
              <p className="text-xl font-semibold text-[#1e1e1e]">
                {shipment.cargo_quantity} units
              </p>
            </div>
          </div>

          {/* Cargo Description */}
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium text-[#969ba0]">
              Cargo Description
            </p>
            <div className="rounded-lg bg-[#f8f9fa] p-4">
              <p className="text-[#464255]">{shipment.cargo_description}</p>
            </div>
          </div>
        </div>

        {/* Cargo Value Information */}
        <div>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#8BC5E326]">
              <Package className="h-5 w-5 text-[#464255]" />
            </div>
            <h3 className="text-xl font-semibold text-[#1e1e1e]">
              Cargo Information
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-[#969ba0]">
                Estimated Cargo Value
              </p>
              <p className="text-2xl font-bold text-[#1e1e1e]">
                {formatCurrency(getEstimatedCargoValue())}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-[#969ba0]">
                Insurance Status
              </p>
              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${shipment.insurance ? "bg-[#81d17c]" : "bg-[#fb5b01]"}`}
                />
                <p className="text-lg font-semibold text-[#1e1e1e]">
                  {shipment.insurance ? "Covered" : "Not Covered"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logistics Steps Timeline */}
      <div className="rounded-lg bg-[#C0DBFB5E] p-6">
        <h3 className="mb-6 text-lg font-bold text-[#1e1e1e]">
          Logistics Timeline
        </h3>

        <div className="relative">
          {/* Main timeline line */}
          <div className="absolute bottom-0 left-4 top-6 w-0.5 bg-[#e1e5ea]" />

          {/* Timeline Steps */}
          <div className="space-y-6">
            {logisticsSteps.map((step, index) => (
              <div key={index} className="flex gap-4">
                <div className="relative z-10">{getStepIcon(step.status)}</div>
                <div className="flex-1 pb-2">
                  <h4 className="font-semibold text-[#1e1e1e]">{step.name}</h4>
                  <p className="text-sm text-[#969ba0]">{step.description}</p>
                  {step.time && (
                    <p className="mt-1 text-xs font-medium text-[#464255]">
                      {step.time}
                    </p>
                  )}
                </div>
                {step.status === "completed" &&
                  index < logisticsSteps.length - 1 && (
                    <div className="flex items-center">
                      <div className="h-2 w-2 rounded-full bg-[#81d17c]" />
                    </div>
                  )}
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 space-y-4 border-t border-[#e1e5ea] pt-6">
          <div className="flex justify-between text-sm">
            <span className="text-[#969ba0]">Mode:</span>
            <span className="font-medium text-[#464255]">
              {shipment.shipment_mode}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#969ba0]">Type:</span>
            <span className="font-medium text-[#464255]">
              {shipment.shipment_type}
            </span>
          </div>
          {shipment.shipping_line && (
            <div className="flex justify-between text-sm">
              <span className="text-[#969ba0]">Line:</span>
              <span className="font-medium text-[#464255]">
                {shipment.shipping_line}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
