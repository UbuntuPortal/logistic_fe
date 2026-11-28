import React, { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FiPlus } from "react-icons/fi";
import { FaTruck, FaMoneyBillWave, FaRegSmileBeam } from "react-icons/fa";
import {
  Tag,
  DollarSign,
  Clock,
  Truck,
  Mail,
  MessageSquare,
  Bell,
  CheckCircle,
  FileText,
} from "lucide-react";
import { useSession } from "next-auth/react";
import axios from "axios";
import { WorkflowStepsProps, Vendor, LogisticForm, Step } from "./types";
import { StepList } from "./StepList";
import { UnifiedStepModal } from "./UnifiedStepModal";
import { useSearchParams } from "next/navigation";

interface LogisticStepApi {
  id: number;
  workflow: string;
  theme_title: string;
  estimated_duration: string;
  logistics_service_provider?: string;
  description?: string;
  start_alert_days_before?: number;
  notify_email?: boolean;
  notify_sms?: boolean;
  // ...other fields as needed
}

interface FinanceStepApi {
  id: number;
  workflow: string;
  step_name: string;
  finance_category: string;
  amount: number;
  reminder_before_days: number;
  auto_remind: boolean;
  // ...other fields as needed
}

export const WorkflowSteps: React.FC<WorkflowStepsProps> = ({
  workflowId,
  initialActiveTab,
  openAddOnMount,
  className,
}) => {
  const { data: session } = useSession();
  const token = session?.user?.accessToken;
  const [activeTab, setActiveTab] = useState<"logistic" | "finance">(
    initialActiveTab || "logistic"
  );
  const [showModal, setShowModal] = useState(false);
  useEffect(() => {
    if (initialActiveTab) setActiveTab(initialActiveTab);
  }, [initialActiveTab]);

  useEffect(() => {
    if (openAddOnMount) {
      // ensure tab is set then open modal
      setActiveTab(initialActiveTab || "logistic");
      setShowModal(true);
    }
  }, [openAddOnMount, initialActiveTab]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [logisticSteps, setLogisticSteps] = useState<Step[]>([]);
  const [financeSteps, setFinanceSteps] = useState<Step[]>([]);

  const [selectedStep, setSelectedStep] = useState<Step | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [stepToDelete, setStepToDelete] = useState<{
    id: string | number;
    type: "logistic" | "finance";
  } | null>(null);

  // Fallback: if create-workflow stored an instruction in sessionStorage to open add-step,
  // read it and open the modal when this component mounts for the matching workflow.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("openWorkflowAdd");
      if (!raw) return;
      const payload = JSON.parse(raw);
      if (payload && payload.workflowId === workflowId) {
        if (payload.tab === "finance" || payload.tab === "logistic") {
          setActiveTab(payload.tab);
          setShowModal(true);
        }
      }
    } catch {
      // ignore
    } finally {
      // Remove fallback to avoid reopening repeatedly
      try {
        sessionStorage.removeItem("openWorkflowAdd");
      } catch {
        // ignore
      }
    }
  }, [workflowId]);

  const fetchLogisticSteps = useCallback(async () => {
    if (!token) return;
    try {
      console.log(
        "[WorkflowSteps] Fetching logistic steps for workflow:",
        workflowId
      );
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/logistics-steps/`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
          },
          params: { workflow: workflowId },
        }
      );
      const filteredLogisticData = (res.data as LogisticStepApi[]).filter(
        step => step.workflow === workflowId
      );
      const steps: Step[] = filteredLogisticData.map(step => ({
        id: step.id,
        label: step.theme_title,
        duration: step.estimated_duration,
        provider: step.logistics_service_provider || "-",
        description: step.description,
        startAlertDaysBefore: step.start_alert_days_before,
        notifyEmail: step.notify_email,
        notifySms: step.notify_sms,
      }));
      setLogisticSteps(steps);
      setLoading(false);
    } catch (err) {
      console.error("[WorkflowSteps] Error fetching logistic steps:", err);
      setLogisticSteps([]);
      setLoading(false);
    }
  }, [token, workflowId]);

  const fetchFinanceSteps = useCallback(async () => {
    if (!token) return;
    try {
      console.log(
        "[WorkflowSteps] Fetching finance steps for workflow:",
        workflowId
      );
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/finance-steps/`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
          },
          params: { workflow: workflowId },
        }
      );
      const filteredFinanceData = (res.data as FinanceStepApi[]).filter(
        step => step.workflow === workflowId
      );
      const steps: Step[] = filteredFinanceData.map(step => ({
        id: step.id,
        label: step.step_name,
        category: step.finance_category,
        amount: String(step.amount),
        reminderBeforeDays: step.reminder_before_days,
        autoRemind: step.auto_remind,
      }));
      setFinanceSteps(steps);
      setLoading(false);
    } catch (err) {
      console.error("[WorkflowSteps] Error fetching finance steps:", err);
      setFinanceSteps([]);
      setLoading(false);
    }
  }, [token, workflowId]);

  useEffect(() => {
    if (!token) return;
    console.log("[WorkflowSteps] Fetching vendors...");
    const fetchVendors = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/vendors/create/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setVendors(res.data || []);
      } catch (err) {
        console.warn("[WorkflowSteps] Vendors fetch failed", err);
      }
    };
    fetchVendors();
  }, [token]);

  useEffect(() => {
    if (activeTab === "logistic") {
      fetchLogisticSteps();
    } else {
      fetchFinanceSteps();
    }
  }, [token, activeTab, workflowId, fetchLogisticSteps, fetchFinanceSteps]);

  const [logisticForm, setLogisticForm] = useState<LogisticForm>({
    name: "",
    description: "",
    estimatedDurationValue: "",
    estimatedDurationUnit: "days",
    logistics_service_provider: "",
    startAlertDaysBefore: "",
    notifyEmail: false,
    notifySms: false,
  });
  const [financeForm, setFinanceForm] = useState({
    step_name: "",
    finance_category: "",
    amount: "",
    reminder_before_days: 0,
    auto_remind: false,
  });
  const [loading, setLoading] = useState(true);

  const handleLogisticChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement;
    setLogisticForm(prev => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleFinanceChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFinanceForm(prev => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleUnifiedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("[WorkflowSteps] handleUnifiedSubmit triggered");
    setLoading(true);
    try {
      const estimated_duration = `${logisticForm.estimatedDurationValue} ${logisticForm.estimatedDurationUnit}`;
      const stepName = logisticForm.name; // Use logistic name for both

      console.log("[WorkflowSteps] Posting unified steps payload", {
        stepName,
        logistic: { ...logisticForm, estimated_duration },
        finance: financeForm,
      });

      // 1. Post Logistic Step
      const logisticRequest = axios.post(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/logistics-steps/`,
        {
          workflow: workflowId,
          theme_title: stepName,
          description: logisticForm.description,
          estimated_duration,
          logistics_service_provider: logisticForm.logistics_service_provider,
          start_alert_days_before: parseInt(
            logisticForm.startAlertDaysBefore,
            10
          ),
          notify_email: logisticForm.notifyEmail,
          notify_sms: logisticForm.notifySms,
        },
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      // 2. Post Finance Step
      const financeRequest = axios.post(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/finance-steps/`,
        {
          workflow: workflowId,
          step_name: stepName,
          finance_category: financeForm.finance_category,
          amount: financeForm.amount,
          reminder_before_days: Number(financeForm.reminder_before_days),
          auto_remind: financeForm.auto_remind,
        },
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      // Execute both
      await Promise.all([logisticRequest, financeRequest]);

      console.log("[WorkflowSteps] Unified steps POST success");
      setShowModal(false);

      // Refresh both lists
      fetchLogisticSteps();
      fetchFinanceSteps();

      // Reset forms
      setLogisticForm({
        name: "",
        description: "",
        estimatedDurationValue: "",
        estimatedDurationUnit: "days",
        logistics_service_provider: "",
        startAlertDaysBefore: "",
        notifyEmail: false,
        notifySms: false,
      });
      setFinanceForm({
        step_name: "",
        finance_category: "",
        amount: "",
        reminder_before_days: 0,
        auto_remind: false,
      });
    } catch (err) {
      console.error("[WorkflowSteps] Unified steps POST failed", err);
      alert(
        "Failed to create steps. Please ensure all fields are filled correctly."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStep = async (
    id: string | number,
    type: "logistic" | "finance"
  ) => {
    console.log("[WorkflowSteps] Deleting step", id, type);
    if (!token) return;

    setLoading(true);
    try {
      const endpoint =
        type === "logistic"
          ? `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/logistics-steps/${id}/`
          : `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/finance-steps/${id}/`;

      await axios.delete(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`[WorkflowSteps] ${type} step ${id} deleted successfully`);
      setShowDetailsModal(false);
      setSelectedStep(null);

      // Refresh the lists
      if (type === "logistic") {
        fetchLogisticSteps();
      } else {
        fetchFinanceSteps();
      }
    } catch (err) {
      console.error(`[WorkflowSteps] Failed to delete ${type} step:`, err);
      alert("Failed to delete step. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const steps = activeTab === "logistic" ? logisticSteps : financeSteps;

  // Placeholder content for empty steps
  const placeholderContent =
    activeTab === "logistic" ? (
      <div className="mb-4 flex w-full max-w-md flex-col items-center rounded border border-blue-100 bg-blue-50 p-4 text-center text-blue-700">
        <FaTruck className="mb-2 animate-bounce text-4xl text-blue-400" />
        <div className="mb-1 text-base font-semibold">
          No logistic steps yet
        </div>
        <div className="mb-2 text-xs">
          Workflow steps will appear here once added or available from backend.
        </div>
        <FaRegSmileBeam className="text-2xl text-blue-300" />
      </div>
    ) : (
      <div className="mb-4 flex w-full max-w-md flex-col items-center rounded border border-green-100 bg-green-50 p-4 text-center text-green-700">
        <FaMoneyBillWave className="mb-2 animate-bounce text-4xl text-green-400" />
        <div className="mb-1 text-base font-semibold">No finance steps yet</div>
        <div className="mb-2 text-xs">
          Finance workflow steps will appear here once added or available from
          backend.
        </div>
        <FaRegSmileBeam className="text-2xl text-green-300" />
      </div>
    );

  const searchParams = useSearchParams();
  useEffect(() => {
    if (!searchParams) return;
    const tabParam = searchParams.get("tab");
    const openAddParam = searchParams.get("openAdd") === "true";
    if (tabParam === "logistic" || tabParam === "finance") {
      setActiveTab(tabParam as "logistic" | "finance");
    }
    if (openAddParam) setShowModal(true);
  }, [searchParams]);

  return (
    <Card className={`${className} h-[250px] overflow-y-auto`}>
      <CardHeader>
        <div className="mb-0 flex items-center justify-center gap-2">
          <button
            className={`flex items-center gap-1 rounded border px-2 py-1 text-sm font-medium ${
              activeTab === "logistic"
                ? "border-blue-300 bg-blue-100 text-blue-700"
                : "border-gray-300 bg-gray-100 text-gray-500"
            }`}
            onClick={() => setActiveTab("logistic")}
          >
            <FaTruck className="text-blue-700" />
            Logistic Step
          </button>
          <button
            className={`flex items-center gap-1 rounded border px-2 py-1 text-sm font-medium ${
              activeTab === "finance"
                ? "border-blue-300 bg-blue-100 text-green-700"
                : "border-gray-300 bg-gray-100 text-gray-500"
            }`}
            onClick={() => setActiveTab("finance")}
          >
            <FaMoneyBillWave className="text-green-700" />
            Finance Step
          </button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center overflow-y-auto p-1 pt-0">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-500"></div>
            <p className="mt-2 text-sm text-gray-500">Loading steps...</p>
          </div>
        ) : steps.length === 0 ? (
          <>{placeholderContent}</>
        ) : (
          <StepList
            steps={steps}
            onStepClick={step => {
              setSelectedStep(step);
              setShowDetailsModal(true);
            }}
          />
        )}
        <button
          className="mt-1 flex items-center gap-1 rounded px-2 py-1 font-semibold text-green-600 transition hover:bg-green-50"
          onClick={() => setShowModal(true)}
        >
          <FiPlus className="text-lg text-green-600" />
          ADD NEW STEP
        </button>
        {showModal && (
          <UnifiedStepModal
            logisticForm={logisticForm}
            handleLogisticChange={handleLogisticChange}
            financeForm={financeForm}
            handleFinanceChange={handleFinanceChange}
            vendors={vendors}
            loading={loading}
            handleSubmit={handleUnifiedSubmit}
            setShowModal={setShowModal}
            fieldClassName="mb-1 h-8 text-sm px-2 py-1"
            labelClassName="mb-0 text-xs"
          />
        )}
      </CardContent>

      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Step Details</DialogTitle>
          </DialogHeader>
          {selectedStep && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 rounded-lg border bg-gradient-to-r from-blue-50 to-indigo-50 p-4">
                <Tag className="h-6 w-6 text-blue-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedStep.label}
                  </h3>
                  <p className="text-sm text-gray-600">Step Details</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {selectedStep.category && (
                  <div className="flex items-center gap-3 rounded-lg border bg-green-50 p-3">
                    <FaMoneyBillWave className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-green-700">
                        Category
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.category}
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.amount && (
                  <div className="flex items-center gap-3 rounded-lg border bg-yellow-50 p-3">
                    <DollarSign className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-yellow-700">
                        Amount
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.amount}
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.duration && (
                  <div className="flex items-center gap-3 rounded-lg border bg-purple-50 p-3">
                    <Clock className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-purple-700">
                        Duration
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.duration}
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.provider && (
                  <div className="flex items-center gap-3 rounded-lg border bg-blue-50 p-3">
                    <Truck className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-blue-700">
                        Provider
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.provider}
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.description && (
                  <div className="flex items-start gap-3 rounded-lg border bg-gray-50 p-3 md:col-span-2">
                    <FileText className="mt-0.5 h-5 w-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-700">
                        Description
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.description}
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.startAlertDaysBefore !== undefined && (
                  <div className="flex items-center gap-3 rounded-lg border bg-orange-50 p-3">
                    <Bell className="h-5 w-5 text-orange-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-orange-700">
                        Alert Days
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.startAlertDaysBefore} days
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.notifyEmail !== undefined && (
                  <div className="flex items-center gap-3 rounded-lg border bg-indigo-50 p-3">
                    <Mail className="h-5 w-5 text-indigo-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-indigo-700">
                        Email Notify
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.notifyEmail ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.notifySms !== undefined && (
                  <div className="flex items-center gap-3 rounded-lg border bg-teal-50 p-3">
                    <MessageSquare className="h-5 w-5 text-teal-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-teal-700">
                        SMS Notify
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.notifySms ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.reminderBeforeDays !== undefined && (
                  <div className="flex items-center gap-3 rounded-lg border bg-red-50 p-3">
                    <Bell className="h-5 w-5 text-red-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-red-700">
                        Reminder Days
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.reminderBeforeDays} days
                      </p>
                    </div>
                  </div>
                )}
                {selectedStep.autoRemind !== undefined && (
                  <div className="flex items-center gap-3 rounded-lg border bg-pink-50 p-3">
                    <CheckCircle className="h-5 w-5 text-pink-600" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-pink-700">
                        Auto Remind
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedStep.autoRemind ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                  onClick={() => {
                    console.log(
                      "[WorkflowSteps] Delete button clicked. Selected Step:",
                      selectedStep
                    );
                    if (selectedStep?.id) {
                      setStepToDelete({
                        id: selectedStep.id,
                        type: activeTab === "logistic" ? "logistic" : "finance",
                      });
                      setShowDeleteConfirm(true);
                    } else {
                      console.warn(
                        "[WorkflowSteps] Cannot delete: selectedStep has no id",
                        selectedStep
                      );
                    }
                  }}
                  disabled={loading}
                >
                  <FileText className="h-4 w-4" />
                  {loading ? "Deleting..." : "Delete Step"}
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600">
              Confirm Deletion
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Are you sure you want to delete this step? This action cannot be
              undone.
            </p>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              onClick={async () => {
                if (stepToDelete) {
                  await handleDeleteStep(stepToDelete.id, stepToDelete.type);
                  setShowDeleteConfirm(false);
                  setStepToDelete(null);
                }
              }}
              disabled={loading}
            >
              {loading ? "Deleting..." : "Yes, Delete"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};
