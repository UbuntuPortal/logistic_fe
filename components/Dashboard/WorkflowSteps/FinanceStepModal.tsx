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
  fieldClassName = "mb-1 h-8 text-sm px-2 py-1",
  labelClassName = "mb-0 text-xs",
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <form
        onSubmit={handleFinanceSubmit}
        className="bg-white rounded shadow-lg p-3 w-full max-w-sm flex flex-col gap-1"
      >
        <div className={labelClassName}>Finance Step Details</div>
        <input
          name="name"
          value={financeForm.name}
          onChange={handleFinanceChange}
          placeholder="Step Name"
          className={fieldClassName}
        />
        <input
          name="finance_category"
          value={financeForm.finance_category}
          onChange={handleFinanceChange}
          placeholder="Category"
          className={fieldClassName}
        />
        <input
          name="amount"
          value={financeForm.amount}
          onChange={handleFinanceChange}
          placeholder="Amount"
          className={fieldClassName}
        />
        <input
          name="reminder_before_days"
          type="number"
          value={financeForm.reminder_before_days}
          onChange={handleFinanceChange}
          placeholder="Remind before (days)"
          className={fieldClassName}
        />
        <label className={labelClassName}>
          <input
            name="auto_remind"
            type="checkbox"
            checked={financeForm.auto_remind}
            onChange={handleFinanceChange}
            className="mr-1"
          />
          Auto Remind
        </label>
        <button
          type="submit"
          className="bg-green-600 text-white rounded px-2 py-1 text-sm mt-1"
          disabled={loading}
        >
          {loading ? "Adding..." : "Add Step"}
        </button>
        <button
          type="button"
          className="text-gray-500 text-xs mt-1"
          onClick={() => setShowModal(false)}
        >
          Cancel
        </button>
      </form>
    </div>
  );
};
