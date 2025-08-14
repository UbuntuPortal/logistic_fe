import React from "react";

interface FinanceStepModalProps {
  financeForm: {
    name: string;
    finance_category: string;
    amount: string;
    reminder_before_days: number;
    auto_remind: boolean;
  };
  handleFinanceChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  loading: boolean;
  handleFinanceSubmit: (e: React.FormEvent) => Promise<void>;
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  fieldClassName?: string;
  labelClassName?: string;
}

export const FinanceStepModal: React.FC<FinanceStepModalProps> = ({
  financeForm,
  handleFinanceChange,
  loading,
  handleFinanceSubmit,
  setShowModal,
  fieldClassName,
  labelClassName,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <form
        onSubmit={handleFinanceSubmit}
        className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md flex flex-col gap-4"
      >
        <h2 className="text-lg font-bold mb-2 text-purple-700">
          Add Finance Step
        </h2>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Step Name
          </label>
          <input
            name="name"
            value={financeForm.name}
            onChange={handleFinanceChange}
            placeholder="e.g. Duty Payment"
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
            Category
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="flex items-center gap-1 cursor-pointer border rounded-full px-2 py-2 transition-colors hover:bg-purple-50">
              <input
                type="radio"
                name="finance_category"
                value="Custom duty"
                checked={financeForm.finance_category === "Custom duty"}
                onChange={handleFinanceChange}
                className="accent-purple-600"
              />
              <span className="text-xs">Custom duty</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer border rounded-full px-2 py-2 transition-colors hover:bg-purple-50">
              <input
                type="radio"
                name="finance_category"
                value="Cargo"
                checked={financeForm.finance_category === "Cargo"}
                onChange={handleFinanceChange}
                className="accent-purple-600"
              />
              <span className="text-xs">Cargo</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer border rounded-full px-2 py-2 transition-colors hover:bg-purple-50">
              <input
                type="radio"
                name="finance_category"
                value="Shipment"
                checked={financeForm.finance_category === "Shipment"}
                onChange={handleFinanceChange}
                className="accent-purple-600"
              />
              <span className="text-xs">Shipment</span>
            </label>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Amount (USD)
          </label>
          <input
            name="amount"
            value={financeForm.amount}
            onChange={handleFinanceChange}
            placeholder="e.g. 1200"
            className={
              fieldClassName ||
              "border rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:border-purple-400"
            }
            required
            type="number"
            min="0"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            className={labelClassName || "text-sm font-medium text-gray-700"}
          >
            Remind Before (days)
          </label>
          <input
            name="reminder_before_days"
            type="number"
            value={financeForm.reminder_before_days}
            onChange={handleFinanceChange}
            placeholder="e.g. 2"
            className={
              fieldClassName ||
              "border rounded px-3 py-2 text-sm focus:outline-none focus:ring focus:border-purple-400"
            }
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            name="auto_remind"
            type="checkbox"
            checked={financeForm.auto_remind}
            onChange={handleFinanceChange}
            className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
          />
          <label className="text-sm text-gray-700">Auto Remind</label>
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
            {loading ? "Adding..." : "Add Step"}
          </button>
        </div>
      </form>
    </div>
  );
};
