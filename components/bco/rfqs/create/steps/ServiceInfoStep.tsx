"use client";

import { useState, useEffect } from "react";
import { X, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export type ServiceInfo = {
  requiredServices: string[];
  origin: string;
  bcoShipment: string;
  bcoCompanyName: string;
  contactPersonEmail: string;
};

interface ServiceInfoStepProps {
  data: ServiceInfo;
  onDataChange: (data: ServiceInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

const availableServices = [
  { value: "sea_shipping", label: "Sea Shipping" },
  { value: "cargo_insurance", label: "Cargo Insurance" },
  { value: "customs_clearance", label: "Customs Clearance" },
  { value: "trade_finance", label: "Trade Finance" },
  { value: "warehousing", label: "Warehousing" },
  { value: "truck_shipping", label: "Truck Shipping" },
  { value: "railway_shipping", label: "Railway Shipping" },
  { value: "air_shipping", label: "Air Shipping" },
  { value: "multimodal_solution", label: "Multimodal Solution" },
];

const bcoTypes = [
  { value: "importer", label: "Importer" },
  { value: "exporter", label: "Exporter" },
  { value: "distributor", label: "Distributor" },
  { value: "end_user", label: "End User" },
  { value: "manufacturer", label: "Manufacturer" },
  { value: "supplier", label: "Supplier" },
];

export default function ServiceInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: ServiceInfoStepProps) {
  const [selectedService, setSelectedService] = useState("");

  useEffect(() => {
    // Validate required fields
    const isValid =
      data.requiredServices.length > 0 &&
      data.origin.trim() !== "" &&
      data.bcoShipment.trim() !== "" &&
      data.bcoCompanyName.trim() !== "" &&
      data.contactPersonEmail.trim() !== "";

    onValidationChange(isValid);
  }, [data]);

  const updateField = (field: keyof ServiceInfo, value: any) => {
    const updatedData = {
      ...data,
      [field]: value,
    };
    onDataChange(updatedData);
  };

  const addService = (serviceValue: string) => {
    if (serviceValue && !data.requiredServices.includes(serviceValue)) {
      const updatedServices = [...data.requiredServices, serviceValue];
      updateField("requiredServices", updatedServices);
      setSelectedService("");
    }
  };

  const removeService = (serviceToRemove: string) => {
    const updatedServices = data.requiredServices.filter(
      service => service !== serviceToRemove
    );
    updateField("requiredServices", updatedServices);
  };

  const getServiceLabel = (value: string) => {
    const service = availableServices.find(s => s.value === value);
    return service ? service.label : value;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-xl font-semibold">Service Info</h3>
        <p className="text-muted-foreground">Specify shipping details</p>
      </div>

      <div className="space-y-6">
        {/* Required Services */}
        <div className="space-y-3">
          <Label>What Service(S) Are You Handling?</Label>
          <div className="space-y-3">
            <Select
              value={selectedService}
              onValueChange={value => {
                addService(value);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Please select" />
              </SelectTrigger>
              <SelectContent>
                {availableServices.map(service => (
                  <SelectItem
                    key={service.value}
                    value={service.value}
                    disabled={data.requiredServices.includes(service.value)}
                  >
                    {service.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {data.requiredServices.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {data.requiredServices.map(service => (
                  <Badge
                    key={service}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {getServiceLabel(service)}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => removeService(service)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Origin */}
        <div className="space-y-2">
          <Label htmlFor="origin">Origin</Label>
          <div className="relative">
            <Input
              id="origin"
              placeholder="Enter location"
              value={data.origin}
              onChange={e => updateField("origin", e.target.value)}
              className="pl-10"
            />
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        {/* BCO Type */}
        <div className="space-y-2">
          <Label htmlFor="bco-type">BCO Type *</Label>
          <Select
            value={data.bcoShipment}
            onValueChange={value => updateField("bcoShipment", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select BCO type" />
            </SelectTrigger>
            <SelectContent>
              {bcoTypes.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* BCO Company Name */}
        <div className="space-y-2">
          <Label htmlFor="bco-company">BCO Company Name</Label>
          <Input
            id="bco-company"
            placeholder="Please enter"
            value={data.bcoCompanyName}
            onChange={e => updateField("bcoCompanyName", e.target.value)}
          />
        </div>

        {/* Contact Person Email */}
        <div className="space-y-2">
          <Label htmlFor="contact-email">Contact Person Email Address</Label>
          <Input
            id="contact-email"
            type="email"
            placeholder="Please enter"
            value={data.contactPersonEmail}
            onChange={e => updateField("contactPersonEmail", e.target.value)}
          />
        </div>
      </div>

      <div className="pt-4">
        <Button variant="link" className="p-0 text-sm text-muted-foreground">
          I&apos;ll do this later
        </Button>
      </div>
    </div>
  );
}
