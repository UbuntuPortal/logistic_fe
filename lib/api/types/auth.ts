export interface RequestFormData {
  credential_invoice?: string;
  packing_list?: string;
  bill_of_landing?: string;
  origin_port?: string;
  destination_port?: string;
  shipper?: string;
  consignee?: string;
  shipment_type?: "import" | "export";
  shipment_mode?:
    | "air freight"
    | "land freigt"
    | "sea freight ssl"
    | "sea freight lcl";
  shipment_date?: string;
  commodity_name?: string;
  package_type?: string;
  package_weight_net?: number;
  package_weight_gross?: number;
  cargo_value?: string;
  bl_number?: string;
  container_numbers?: string;
  shipping_line?: string;
  vessel_name?: string;
  service_type?:
    | "sea_shipping"
    | "cargo_insurance"
    | "customs_clearance"
    | "trade_finance"
    | "warehousing"
    | "truck_shipping"
    | "railway_shipping"
    | "air_shipping"
    | "multimodal_solution";
  bco_type?:
    | "importer"
    | "exporter"
    | "distributor"
    | "end_user"
    | "manufacturer"
    | "supplier";
  freight_forwarders_ids: string[];
}

export interface CreateRequestPayload extends RequestFormData {}

export interface RequestResponse extends RequestFormData {
  id?: string;
}
