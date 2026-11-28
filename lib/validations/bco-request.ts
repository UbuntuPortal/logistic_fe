import { z } from "zod";

// Request Info Step Schema
export const requestInfoSchema = z.object({
  origin_port: z.string().min(1, "Origin port is required"),
  destination_port: z.string().min(1, "Destination port is required"),
  shipper: z.string().min(1, "Shipper is required"),
  consignee: z.string().min(1, "Consignee is required"),
  shipment_type: z.string().min(1, "Please select shipment type"),
  shipment_mode: z.string().min(1, "Please select shipment mode"),
});

// Commodity Info Schema
export const commodityInfoSchema = z.object({
  commodities: z
    .array(
      z.object({
        type: z.string().min(1, "Package type is required"),
        weight: z.string().min(1, "Weight is required"),
        value: z.string().min(1, "Value is required"),
        description: z.string().min(1, "Description is required"),
      })
    )
    .min(1, "At least one commodity is required"),
});

// Shipping Info Schema
export const shippingInfoSchema = z.object({
  bl_number: z.string().min(1, "BL number is required"),
  container_numbers: z
    .array(z.string().min(1))
    .min(1, "At least one container number is required"),
  shipping_line: z.string().min(1, "Shipping line is required"),
  vessel_name: z.string().min(1, "Vessel name is required"),
});

// Service Info Schema
export const serviceInfoSchema = z.object({
  requiredServices: z
    .array(z.string())
    .min(1, "Please select at least one service"),
  origin: z.string().min(1, "Origin is required"),
  bcoShipment: z.string().min(1, "Please select BCO type"),
  bcoCompanyName: z.string().min(1, "Company name is required"),
  contactPersonEmail: z.string().email("Please enter a valid email"),
});

// Freight Forwarder Selection Schema
export const freightForwarderSchema = z.object({
  selectedCountry: z.string().min(1, "Please select a country"),
  freightForwarders: z
    .array(z.union([z.string(), z.number()]))
    .min(1, "Please select at least one freight forwarder"),
});

// Export types
export type RequestInfoData = z.infer<typeof requestInfoSchema>;
export type CommodityInfoData = z.infer<typeof commodityInfoSchema>;
export type ShippingInfoData = z.infer<typeof shippingInfoSchema>;
export type ServiceInfoData = z.infer<typeof serviceInfoSchema>;
export type FreightForwarderData = z.infer<typeof freightForwarderSchema>;
