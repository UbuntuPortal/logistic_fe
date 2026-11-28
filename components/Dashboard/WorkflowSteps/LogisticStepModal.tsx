import React from "react";
import { VendorSelect } from "./VendorSelect";
import { LogisticForm, Vendor } from "./types";

interface LogisticStepModalProps {
  logisticForm: LogisticForm;
  handleLogisticChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  vendors: Vendor[];
  loading: boolean;
  handleLogisticSubmit: (e: React.FormEvent) => Promise<void>;
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  fieldClassName?: string;
  labelClassName?: string;
}

export const LogisticStepModal: React.FC<LogisticStepModalProps> = ({
  logisticForm,
  handleLogisticChange,
  vendors,
  loading,
  handleLogisticSubmit,
  setShowModal,
  fieldClassName,
  labelClassName,
}) => {
  console.log("[LogisticStepModal] Render, form state:", logisticForm);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <form
        onSubmit={handleLogisticSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-lg bg-white p-6 shadow-xl"
      >
        <h2 className="mb-2 text-lg font-bold text-purple-700">
          Add Logistic Step
        </h2>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Step Name
          </label>
          <select
            name="name"
            value={logisticForm.name}
            onChange={handleLogisticChange}
            className={
              fieldClassName ||
              "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
            }
            required
          >
            <option value="" disabled>
              Select a step name
            </option>
            <option value="trucking">Trucking</option>
            <option value="warehousing">Warehousing</option>
            <option value="customs clearance">Customs Clearance</option>
            <option value="rail">Rail</option>
            <option value="NVOCC">NVOCC</option>
            <option value="shipping brokerage">Shipping Brokerage</option>
            <option value="air cargo handling">Air Cargo Handling</option>
            <option value="insurance">Insurance</option>
            <option value="consolidation">Consolidation</option>
            <option value="packaging">Packaging</option>
            <option value="cross-docking">Cross-Docking</option>
            <option value="last mile">Last Mile</option>
            <option value="ground expedite">Ground Expedite</option>
            <option value="reverse logistics">Reverse Logistics</option>
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Description
          </label>
          <textarea
            rows={3}
            name="description"
            value={logisticForm.description}
            onChange={handleLogisticChange}
            className={
              fieldClassName ||
              "resize-none rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
            }
            placeholder="Brief description of this step"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Vendor
          </label>
          <div className="rounded-md bg-purple-50 p-2">
            <VendorSelect
              value={logisticForm.logistics_service_provider}
              onChange={handleLogisticChange}
              vendors={vendors}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Estimated Duration
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              name="estimatedDurationValue"
              min="1"
              value={logisticForm.estimatedDurationValue}
              onChange={handleLogisticChange}
              className={
                fieldClassName ||
                "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
              }
              placeholder="e.g. 3"
              required
            />
            <select
              name="estimatedDurationUnit"
              value={logisticForm.estimatedDurationUnit}
              onChange={handleLogisticChange}
              className={
                fieldClassName ||
                "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
              }
            >
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Start Alert (Days Before)
          </label>
          <input
            type="number"
            name="startAlertDaysBefore"
            value={logisticForm.startAlertDaysBefore}
            onChange={handleLogisticChange}
            className={
              fieldClassName ||
              "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
            }
            placeholder="e.g. 2"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Notifications
          </label>
          <div className="flex gap-4 rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
              <input
                type="checkbox"
                name="notifyEmail"
                checked={logisticForm.notifyEmail}
                onChange={handleLogisticChange}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-400"
              />
              Email
            </label>
            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
              <input
                type="checkbox"
                name="notifySms"
                checked={logisticForm.notifySms}
                onChange={handleLogisticChange}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-400"
              />
              SMS
            </label>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            className="rounded bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Step"}
          </button>
        </div>
      </form>
    </div>
  );
};
