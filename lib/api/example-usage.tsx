/**
 * Example usage of the API integration hooks
 * This file demonstrates how to use the API hooks in your components
 */

import React from "react";
import {
  useShipments,
  useCreateShipment,
  useWorkflows,
  useCreateWorkflow,
  useVendors,
  useServices,
} from "./hooks";
import type { CreateShipmentPayload, CreateWorkflowPayload } from "./types";

// Example: Shipments List Component
export function ShipmentsList() {
  const { data: shipments, isLoading, error } = useShipments();
  const createShipmentMutation = useCreateShipment();

  const handleCreateShipment = async (shipmentData: CreateShipmentPayload) => {
    try {
      await createShipmentMutation.mutateAsync(shipmentData);
      console.log("Shipment created successfully!");
    } catch (error) {
      console.error("Failed to create shipment:", error);
    }
  };

  if (isLoading) return <div>Loading shipments...</div>;
  if (error) return <div>Error loading shipments: {error.message}</div>;

  return (
    <div>
      <h2>Shipments</h2>
      {shipments?.map(shipment => (
        <div key={shipment.id}>
          <p>Tracking ID: {shipment.tracking_id}</p>
          <p>Origin: {shipment.origin_port}</p>
          <p>Destination: {shipment.destination_port}</p>
          <p>Status: {shipment.status}</p>
        </div>
      ))}
      <button
        onClick={() =>
          handleCreateShipment({
            origin_port: "Port of Mombasa",
            destination_port: "Port of Dar es Salaam",
            shipper: "ABC Company",
            consignee_number: "CON123",
            commodity_name: "Electronics",
            cargo_description: "Consumer electronics",
            total_cargo_weight: "1000.00",
            shipment_type: "Export",
            shipment_mode: "Sea Freight FCL",
            bl_number: "BL001",
            container_number: "CONT001",
            shipment_start_time: "08:00",
            estimated_delivery_time: "17:00",
            shipment_start_date: "2024-01-15",
            bco_name: "ABC Trading",
            estimated_delivery: "2024-01-25",
            bco_email: "contact@abctrading.com",
            cargo_quantity: 50,
          })
        }
        disabled={createShipmentMutation.isPending}
      >
        {createShipmentMutation.isPending ? "Creating..." : "Create Shipment"}
      </button>
    </div>
  );
}

// Example: Workflows Component
export function WorkflowsList() {
  const { data: workflows, isLoading } = useWorkflows();
  const createWorkflowMutation = useCreateWorkflow();

  const handleCreateWorkflow = async (workflowData: CreateWorkflowPayload) => {
    try {
      await createWorkflowMutation.mutateAsync(workflowData);
      console.log("Workflow created successfully!");
    } catch (error) {
      console.error("Failed to create workflow:", error);
    }
  };

  if (isLoading) return <div>Loading workflows...</div>;

  return (
    <div>
      <h2>Workflows</h2>
      {workflows?.map(workflow => (
        <div key={workflow.id}>
          <p>Name: {workflow.workflow_name}</p>
          <p>Status: {workflow.status}</p>
          <p>Type: {workflow.shipment_type}</p>
          <p>Mode: {workflow.shipment_mode}</p>
        </div>
      ))}
      <button
        onClick={() =>
          handleCreateWorkflow({
            workflow_name: "Import Electronics Workflow",
            description: "Workflow for importing electronics from China",
            shipment_type: "IMPORT",
            shipment_mode: "SEA",
            currency: "USD",
            track_finance: true,
            premium_support: false,
          })
        }
        disabled={createWorkflowMutation.isPending}
      >
        Create Workflow
      </button>
    </div>
  );
}

// Example: Vendors and Services Component
export function VendorsAndServices() {
  const { data: vendors } = useVendors();
  const { data: services } = useServices();

  return (
    <div>
      <h2>Vendors</h2>
      {vendors?.map(vendor => (
        <div key={vendor.vendor_id}>
          <p>Name: {vendor.name}</p>
          <p>Email: {vendor.email}</p>
          <p>Payment: {vendor.payment_method}</p>
        </div>
      ))}

      <h2>Services</h2>
      {services?.map(service => (
        <div key={service.id}>
          <p>Service: {service.name}</p>
        </div>
      ))}
    </div>
  );
}
