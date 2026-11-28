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
        className="flex w-full max-w-md flex-col gap-4 rounded-lg bg-white p-6 shadow-xl"
      >
        <h2 className="mb-2 text-lg font-bold text-purple-700">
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
              "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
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
            <label className="flex cursor-pointer items-center gap-1 rounded-full border px-2 py-2 transition-colors hover:bg-purple-50">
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
            <label className="flex cursor-pointer items-center gap-1 rounded-full border px-2 py-2 transition-colors hover:bg-purple-50">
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
            <label className="flex cursor-pointer items-center gap-1 rounded-full border px-2 py-2 transition-colors hover:bg-purple-50">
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
              "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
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
              "rounded border px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring"
            }
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            name="auto_remind"
            type="checkbox"
            checked={financeForm.auto_remind}
            onChange={handleFinanceChange}
            className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
          />
          <label className="text-sm text-gray-700">Auto Remind</label>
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
            {loading ? "Adding..." : "Add Step"}
          </button>
        </div>
      </form>
    </div>
  );
};
