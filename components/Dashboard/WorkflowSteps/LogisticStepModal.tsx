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
  fieldClassName = "mb-1 h-8 text-sm px-2 py-1",
  labelClassName = "mb-0 text-xs",
}) => {
  console.log("[LogisticStepModal] Render, form state:", logisticForm);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <form
        onSubmit={handleLogisticSubmit}
        className="bg-white rounded shadow-lg p-3 w-full max-w-sm flex flex-col gap-1"
      >
        <div className={labelClassName}>Logistic Step Details</div>
        <input
          name="name"
          value={logisticForm.name}
          onChange={handleLogisticChange}
          placeholder="Step Name"
          className={fieldClassName}
        />
        <div className="space-y-1">
          <label className="text-sm font-bold text-black tracking-wide">
            Description
          </label>
          <textarea
            rows={3}
            name="description"
            value={logisticForm.description}
            onChange={handleLogisticChange}
            className="w-full resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="Brief description of this step"
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-bold text-black tracking-wide">
            LSP
          </label>
          <VendorSelect
            value={logisticForm.logistics_service_provider}
            onChange={handleLogisticChange}
            vendors={vendors}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-bold text-black tracking-wide">
            Estimated Duration
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              name="estimatedDurationValue"
              min="1"
              value={logisticForm.estimatedDurationValue}
              onChange={handleLogisticChange}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="e.g. 3"
              required
            />
            <select
              name="estimatedDurationUnit"
              value={logisticForm.estimatedDurationUnit}
              onChange={handleLogisticChange}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-bold text-black tracking-wide">
            Start Alert (Days Before)
          </label>
          <input
            type="number"
            name="startAlertDaysBefore"
            value={logisticForm.startAlertDaysBefore}
            onChange={handleLogisticChange}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="e.g. 2"
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-bold text-black tracking-wide">
            Notifications
          </label>
          <div className="flex gap-4 py-2 px-3 rounded-md border border-gray-200 bg-gray-50">
            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
              <input
                type="checkbox"
                name="notifyEmail"
                checked={logisticForm.notifyEmail}
                onChange={handleLogisticChange}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-400"
              />{" "}
              Email
            </label>
            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
              <input
                type="checkbox"
                name="notifySms"
                checked={logisticForm.notifySms}
                onChange={handleLogisticChange}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-400"
              />{" "}
              SMS
            </label>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 rounded-md hover:bg-gray-100 transition"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-sm font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-md border border-green-200 shadow-sm transition"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Step"}
          </button>
        </div>
      </form>
    </div>
  );
};
