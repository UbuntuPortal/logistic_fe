import React from "react";
import { VendorSelect } from "./VendorSelect";
import { LogisticForm, Vendor } from "./types";
import { FaTruck, FaMoneyBillWave } from "react-icons/fa";

interface UnifiedStepModalProps {
  logisticForm: LogisticForm;
  financeForm: {
    step_name: string;
    finance_category: string;
    amount: string;
    reminder_before_days: number;
    auto_remind: boolean;
  };
  handleLogisticChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  handleFinanceChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  vendors: Vendor[];
  loading: boolean;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  fieldClassName?: string;
  labelClassName?: string;
}

export const UnifiedStepModal: React.FC<UnifiedStepModalProps> = ({
  logisticForm,
  financeForm,
  handleLogisticChange,
  handleFinanceChange,
  vendors,
  loading,
  handleSubmit,
  setShowModal,
  fieldClassName,
  labelClassName,
}) => {
  // Sync step names - we use logisticForm.name as the master
  const handleNameChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    handleLogisticChange(e);
    // Manually trigger finance change too if needed, but WorkflowSteps should handle it in submit
    // if we just use the same value for both in the handleUnifiedSubmit
  };

  const commonLabelClass =
    labelClassName || "text-sm font-medium text-gray-700";
  const commonFieldClass =
    fieldClassName ||
    "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30 p-4">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col gap-4 overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-xl font-bold text-black">
            Add New Workflow Step
          </h2>
          <button
            type="button"
            onClick={() => setShowModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Shared Step Name */}
        <div className="flex flex-col gap-2 rounded-lg bg-purple-50 p-4">
          <label className="text-sm font-bold text-purple-800">
            STEP NAME (Applies to both Logistics & Finance)
          </label>
          <select
            name="name"
            value={logisticForm.name}
            onChange={handleNameChange}
            className={
              commonFieldClass + " w-full border-purple-200 font-semibold"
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

        <div className="mt-2 grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Logistics Section */}
          <div className="flex flex-col gap-4 border-r border-gray-100 pr-0 md:pr-8">
            <div className="flex items-center gap-2 border-b pb-1">
              <FaTruck className="text-blue-600" />
              <h3 className="text-md font-bold uppercase tracking-wider text-blue-800">
                Logistics Details
              </h3>
            </div>

            <div className="flex flex-col gap-2">
              <label className={commonLabelClass}>Description</label>
              <textarea
                rows={2}
                name="description"
                value={logisticForm.description}
                onChange={handleLogisticChange}
                className={commonFieldClass + " resize-none"}
                placeholder="Brief description of the logistics part"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className={commonLabelClass}>Vendor</label>
              <div className="rounded-md border border-blue-100 bg-blue-50 p-2">
                <VendorSelect
                  value={logisticForm.logistics_service_provider}
                  onChange={handleLogisticChange}
                  vendors={vendors}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-2">
                <label className={commonLabelClass}>Duration</label>
                <input
                  type="number"
                  name="estimatedDurationValue"
                  min="1"
                  value={logisticForm.estimatedDurationValue}
                  onChange={handleLogisticChange}
                  className={commonFieldClass}
                  placeholder="Value"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className={commonLabelClass}>Unit</label>
                <select
                  name="estimatedDurationUnit"
                  value={logisticForm.estimatedDurationUnit}
                  onChange={handleLogisticChange}
                  className={commonFieldClass}
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className={commonLabelClass}>
                Start Alert (Days Before)
              </label>
              <input
                type="number"
                name="startAlertDaysBefore"
                value={logisticForm.startAlertDaysBefore}
                onChange={handleLogisticChange}
                className={commonFieldClass}
                placeholder="e.g. 2"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className={commonLabelClass}>Notifications</label>
              <div className="flex gap-4 rounded-md border border-blue-100 bg-blue-50 px-3 py-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                  <input
                    type="checkbox"
                    name="notifyEmail"
                    checked={logisticForm.notifyEmail}
                    onChange={handleLogisticChange}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-400"
                  />
                  Email
                </label>
                <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                  <input
                    type="checkbox"
                    name="notifySms"
                    checked={logisticForm.notifySms}
                    onChange={handleLogisticChange}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-400"
                  />
                  SMS
                </label>
              </div>
            </div>
          </div>

          {/* Finance Section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b pb-1">
              <FaMoneyBillWave className="text-green-600" />
              <h3 className="text-md font-bold uppercase tracking-wider text-green-800">
                Finance Details
              </h3>
            </div>

            <div className="flex flex-col gap-2">
              <label className={commonLabelClass}>Category</label>
              <div className="grid grid-cols-2 gap-2">
                {["Custom duty", "Cargo", "Shipment"].map(cat => (
                  <label
                    key={cat}
                    className="flex cursor-pointer items-center gap-1 rounded-full border px-2 py-1 transition-colors hover:bg-green-50"
                  >
                    <input
                      type="radio"
                      name="finance_category"
                      value={cat}
                      checked={financeForm.finance_category === cat}
                      onChange={handleFinanceChange}
                      className="accent-green-600"
                    />
                    <span className="text-xs">{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className={commonLabelClass}>Amount (USD)</label>
              <input
                name="amount"
                value={financeForm.amount}
                onChange={handleFinanceChange}
                className={commonFieldClass}
                placeholder="e.g. 1200"
                required
                type="number"
                min="0"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className={commonLabelClass}>Remind Before (days)</label>
              <input
                name="reminder_before_days"
                type="number"
                value={financeForm.reminder_before_days}
                onChange={handleFinanceChange}
                className={commonFieldClass}
                placeholder="e.g. 2"
              />
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-100 bg-green-50 p-3">
              <input
                name="auto_remind"
                id="auto_remind_unified"
                type="checkbox"
                checked={financeForm.auto_remind}
                onChange={handleFinanceChange}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <label
                htmlFor="auto_remind_unified"
                className="text-sm font-medium text-green-800"
              >
                Enable Auto Remind for this step
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t pt-4">
          <button
            type="button"
            className="rounded px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded bg-black px-8 py-2 text-sm font-bold text-white transition hover:bg-gray-800 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Creating both steps..." : "Create Steps"}
          </button>
        </div>
      </form>
    </div>
  );
};
