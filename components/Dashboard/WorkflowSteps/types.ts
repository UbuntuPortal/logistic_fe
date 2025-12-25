export interface WorkflowStepsProps {
  workflowId: string;
  initialActiveTab?: "logistic" | "finance";
  openAddOnMount?: boolean;
  className?: string;
}

export interface Vendor {
  id: string;
  name: string;
}

export interface Step {
  id?: number | string;
  label: string;
  category?: string;
  amount?: string;
  duration?: string;
  provider?: string;
  description?: string;
  startAlertDaysBefore?: number;
  notifyEmail?: boolean;
  notifySms?: boolean;
  reminderBeforeDays?: number;
  autoRemind?: boolean;
}

export interface LogisticForm {
  name: string;
  description: string;
  estimatedDurationValue: string;
  estimatedDurationUnit: string;
  logistics_service_provider: string;
  startAlertDaysBefore: string;
  notifyEmail: boolean;
  notifySms: boolean;
}

export interface FinanceStepApi {
  name: string;
  finance_category: string;
  amount: string;
  reminder_before_days: number;
  auto_remind: boolean;
  // ...other fields as needed
}

export interface StepModalProps {
  activeTab: "logistic" | "finance";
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
  handleFinanceSubmit: (e: React.FormEvent) => Promise<void>;
}

export interface LogisticStepModalProps {
  logisticForm: LogisticForm;
  handleLogisticChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  vendors: Vendor[];
  loading: boolean;
  handleLogisticSubmit: (e: React.FormEvent) => void;
  setShowModal: (show: boolean) => void;
  fieldClassName?: string;
  labelClassName?: string;
}

export interface FinanceStepModalProps {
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
  handleFinanceSubmit: (e: React.FormEvent) => void;
  setShowModal: (show: boolean) => void;
  fieldClassName?: string;
  labelClassName?: string;
}
