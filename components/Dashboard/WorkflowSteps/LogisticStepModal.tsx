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
        className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md flex flex-col gap-4"
      >
        <h2 className="text-lg font-bold mb-2 text-purple-700">
          Add Logistic Step
        </h2>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Step Name
          </label>
          <input
            name="name"
            value={logisticForm.name}
            onChange={handleLogisticChange}
            placeholder="e.g. Customs Clearance"
            className={
              fieldClassName ||
              "border rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:border-purple-400"
            }
            required
          />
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
              "border rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:border-purple-400 resize-none"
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
          <div className="bg-purple-50 rounded-md p-2">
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
                "border rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:border-purple-400"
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
                "border rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:border-purple-400"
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
              "border rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:border-purple-400"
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
          <div className="flex gap-4 py-2 px-3 rounded-md border border-gray-200 bg-gray-50">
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
        <div className="flex gap-3 mt-4 justify-end">
          <button
            type="button"
            className="bg-gray-100 text-gray-700 rounded px-4 py-2 text-sm font-semibold hover:bg-gray-200 transition"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-primary text-white rounded px-4 py-2 text-sm font-semibold hover:bg-primary/90 transition"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Step"}
          </button>
        </div>
      </form>
    </div>
  );
};
