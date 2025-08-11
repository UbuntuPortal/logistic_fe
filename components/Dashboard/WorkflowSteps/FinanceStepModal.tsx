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
}

export const FinanceStepModal: React.FC<FinanceStepModalProps> = ({
  financeForm,
  handleFinanceChange,
  loading,
  handleFinanceSubmit,
  setShowModal,
}) => {
  console.log("[FinanceStepModal] Render, form state:", financeForm);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4">
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg border border-gray-100 animate-in fade-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setShowModal(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
          aria-label="Close modal"
        >
          ×
        </button>
        <div className="px-6 pt-6 pb-2 border-b">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 uppercase tracking-wide">
              Finance
            </span>
            <span>Add New Step</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Provide the details below to register a new finance workflow step.
          </p>
        </div>
        <form onSubmit={handleFinanceSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={financeForm.name}
              onChange={handleFinanceChange}
              className="w-full border rounded px-2 py-1"
              placeholder="e.g. Duty Payment"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Finance Category
            </label>
            <div className="grid grid-cols-3 gap-3 mt-1">
              {["Custom duty", "Freight", "Cargo"].map((option) => (
                <label
                  key={option}
                  className="flex items-center gap-2 text-xs font-medium text-gray-700 border border-gray-300 rounded-full px-3 py-2 cursor-pointer transition-colors hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name="finance_category"
                    value={option}
                    checked={financeForm.finance_category === option}
                    onChange={handleFinanceChange}
                    className="accent-blue-600"
                  />{" "}
                  {option}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Amount</label>
            <input
              type="text"
              name="amount"
              value={financeForm.amount}
              onChange={handleFinanceChange}
              className="w-full border rounded px-2 py-1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Reminder Before Days
            </label>
            <input
              type="number"
              name="reminder_before_days"
              value={financeForm.reminder_before_days}
              onChange={handleFinanceChange}
              className="w-full border rounded px-2 py-1"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="auto_remind"
              checked={financeForm.auto_remind}
              onChange={handleFinanceChange}
              className="h-4 w-4"
            />
            <label className="text-sm">Auto Remind</label>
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
    </div>
  );
};
