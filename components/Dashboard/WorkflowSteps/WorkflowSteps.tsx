import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { FiPlus } from "react-icons/fi";
import { FaTruck, FaMoneyBillWave, FaRegSmileBeam } from "react-icons/fa";
import { useSession } from "next-auth/react";
import axios from "axios";
import { WorkflowStepsProps, Vendor, LogisticForm, Step } from "./types";
import { StepList } from "./StepList";
import { LogisticStepModal } from "./LogisticStepModal";
import { FinanceStepModal } from "./FinanceStepModal";
import { useSearchParams } from "next/navigation";

interface LogisticStepApi {
  theme_title: string;
  estimated_duration: string;
  logistics_service_provider?: string;
  // ...other fields as needed
}

interface FinanceStepApi {
  name: string;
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
        console.log("[WorkflowSteps] Vendors fetch success:", res.data);
        setVendors(res.data.vendors || []);
      } catch (err) {
        console.warn("[WorkflowSteps] Vendors fetch failed", err);
        // handle error silently
      }
    };
    fetchVendors();
  }, [token]);

  useEffect(() => {
    if (!token || activeTab !== "logistic") return;
    console.log(
      "[WorkflowSteps] useEffect logistic steps triggered. Active tab:",
      activeTab
    );
    const fetchLogisticSteps = async () => {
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
            params: {
              workflow: workflowId,
            },
          }
        );
        console.log("[WorkflowSteps] Logistic steps response:", res.data);
        let steps: Step[] = ((res.data as LogisticStepApi[]) || [])
          .slice(0, 3)
          .map((step) => ({
            label: step.theme_title,
            duration: step.estimated_duration,
            provider: step.logistics_service_provider || "-",
          }));
        if (steps.length === 0) {
          steps = [
            {
              label: "Customs Clearance",
              duration: "2 days",
              provider: "Alcance Express",
            },
            {
              label: "Port Handling",
              duration: "1 day",
              provider: "APM Terminals",
            },
            {
              label: "Inland Delivery",
              duration: "3 days",
              provider: "Alcance Express",
            },
          ];
        }
        setLogisticSteps(steps);
      } catch (err) {
        console.error("[WorkflowSteps] Error fetching logistic steps:", err);
        setLogisticSteps([
          {
            label: "Customs Clearance",
            duration: "2 days",
            provider: "Alcance Express",
          },
          {
            label: "Port Handling",
            duration: "1 day",
            provider: "APM Terminals",
          },
          {
            label: "Inland Delivery",
            duration: "3 days",
            provider: "Alcance Express",
          },
        ]);
      }
    };
    fetchLogisticSteps();
  }, [token, activeTab, workflowId]);

  useEffect(() => {
    if (!token || activeTab !== "finance") return;
    console.log(
      "[WorkflowSteps] useEffect finance steps triggered. Active tab:",
      activeTab
    );
    const fetchFinanceSteps = async () => {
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
            params: {
              workflow: workflowId,
            },
          }
        );
        console.log("[WorkflowSteps] Finance steps response:", res.data);
        let steps: Step[] = ((res.data as FinanceStepApi[]) || [])
          .slice(0, 3)
          .map((step) => ({
            label: step.name,
            category: step.finance_category,
            amount: String(step.amount),
          }));
        if (steps.length === 0) {
          steps = [
            {
              label: "Duty Payment",
              category: "Custom Duty",
              amount: "$1200",
            },
            {
              label: "Freight Charge",
              category: "Freight",
              amount: "$800",
            },
            {
              label: "Cargo Insurance",
              category: "Cargo",
              amount: "$300",
            },
          ];
        }
        setFinanceSteps(steps);
      } catch (err) {
        console.error("[WorkflowSteps] Error fetching finance steps:", err);
        setFinanceSteps([
          {
            label: "Duty Payment",
            category: "Custom Duty",
            amount: "$1200",
          },
          {
            label: "Freight Charge",
            category: "Freight",
            amount: "$800",
          },
          {
            label: "Cargo Insurance",
            category: "Cargo",
            amount: "$300",
          },
        ]);
      }
    };
    fetchFinanceSteps();
  }, [token, activeTab, workflowId]);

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
    name: "",
    finance_category: "",
    amount: "",
    reminder_before_days: 0,
    auto_remind: false,
  });
  const [loading, setLoading] = useState(false);

  const handleLogisticChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement;
    setLogisticForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleFinanceChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFinanceForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleLogisticSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("[WorkflowSteps] handleLogisticSubmit triggered");
    setLoading(true);
    try {
      const estimated_duration = `${logisticForm.estimatedDurationValue} ${logisticForm.estimatedDurationUnit}`;
      console.log("[WorkflowSteps] Posting logistic step payload", {
        workflow: workflowId,
        theme_title: logisticForm.name,
        description: logisticForm.description,
        estimated_duration,
        logistics_service_provider: logisticForm.logistics_service_provider,
        start_alert_days_before: logisticForm.startAlertDaysBefore,
        notify_email: logisticForm.notifyEmail,
        notify_sms: logisticForm.notifySms,
      });
      await axios.post(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/logistics-steps/`,
        {
          workflow: workflowId,
          theme_title: logisticForm.name,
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
      console.log("[WorkflowSteps] Logistic step POST success");
      setShowModal(false);
    } catch (err) {
      console.error("[WorkflowSteps] Logistic step POST failed", err);
      // Optionally show error
    } finally {
      setLoading(false);
    }
  };

  const handleFinanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("[WorkflowSteps] handleFinanceSubmit triggered");
    setLoading(true);
    try {
      console.log("[WorkflowSteps] Posting finance step payload", {
        workflow: workflowId,
        name: financeForm.name,
        finance_category: financeForm.finance_category,
        amount: financeForm.amount,
        reminder_before_days: financeForm.reminder_before_days,
        auto_remind: financeForm.auto_remind,
      });
      await axios.post(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/finance-steps/`,
        {
          workflow: workflowId,
          finance_category: financeForm.finance_category,
          amount: financeForm.amount,
          reminder_before_days: Number(financeForm.reminder_before_days),
          auto_remind: financeForm.auto_remind,
          // name intentionally omitted unless backend supports it
        },
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );
      console.log("[WorkflowSteps] Finance step POST success");
      setShowModal(false);
      // Refetch finance steps after successful POST
      if (activeTab === "finance") {
        console.log("[WorkflowSteps] Refetching finance steps after POST");
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/finance-steps/`,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
              Accept: "application/json",
            },
            params: {
              workflow: workflowId,
            },
          }
        );
        const steps: Step[] = ((res.data as FinanceStepApi[]) || [])
          .slice(0, 3)
          .map((step) => ({
            label: step.name,
            category: step.finance_category,
            amount: String(step.amount),
          }));
        setFinanceSteps(steps);
      }
    } catch (err) {
      console.error("[WorkflowSteps] Finance step POST failed", err);
      // Optionally show error
    } finally {
      setLoading(false);
    }
  };

  const steps = activeTab === "logistic" ? logisticSteps : financeSteps;

  // Placeholder content for empty steps
  const placeholderContent =
    activeTab === "logistic" ? (
      <div className="w-full max-w-md p-4 rounded bg-blue-50 border border-blue-100 text-blue-700 text-center mb-4 flex flex-col items-center">
        <FaTruck className="text-4xl mb-2 text-blue-400 animate-bounce" />
        <div className="font-semibold text-base mb-1">
          No logistic steps yet
        </div>
        <div className="text-xs mb-2">
          Workflow steps will appear here once added or available from backend.
        </div>
        <FaRegSmileBeam className="text-2xl text-blue-300" />
      </div>
    ) : (
      <div className="w-full max-w-md p-4 rounded bg-green-50 border border-green-100 text-green-700 text-center mb-4 flex flex-col items-center">
        <FaMoneyBillWave className="text-4xl mb-2 text-green-400 animate-bounce" />
        <div className="font-semibold text-base mb-1">No finance steps yet</div>
        <div className="text-xs mb-2">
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
    <Card>
      <CardHeader>
        <div className="flex gap-4 mb-0 justify-center items-center">
          <button
            className={`px-2 py-1 rounded text-sm font-medium flex items-center gap-1 border ${
              activeTab === "logistic"
                ? "bg-blue-100 text-blue-700 border-blue-300"
                : "bg-gray-100 text-gray-500 border-gray-300"
            }`}
            onClick={() => setActiveTab("logistic")}
          >
            <FaTruck className="text-blue-700" />
            Logistic Step
          </button>
          <button
            className={`px-2 py-1 rounded text-sm font-medium flex items-center gap-1 border ${
              activeTab === "finance"
                ? "bg-blue-100 text-green-700 border-blue-300"
                : "bg-gray-100 text-gray-500 border-gray-300"
            }`}
            onClick={() => setActiveTab("finance")}
          >
            <FaMoneyBillWave className="text-green-700" />
            Finance Step
          </button>
        </div>
      </CardHeader>
      <CardContent className=" flex flex-col items-center justify-center p-1 pt-0">
        {steps.length === 0 ? (
          <>{placeholderContent}</>
        ) : (
          <StepList steps={steps} />
        )}
        <button
          className="px-2 py-1 text-green-600 rounded font-semibold hover:bg-green-50 transition flex items-center gap-1 mt-1"
          onClick={() => setShowModal(true)}
        >
          <FiPlus className="text-green-600 text-lg" />
          ADD NEW STEP
        </button>
        {showModal &&
          (activeTab === "logistic" ? (
            <LogisticStepModal
              logisticForm={logisticForm}
              handleLogisticChange={handleLogisticChange}
              vendors={vendors}
              loading={loading}
              handleLogisticSubmit={handleLogisticSubmit}
              setShowModal={setShowModal}
              fieldClassName="mb-1 h-8 text-sm px-2 py-1"
              labelClassName="mb-0 text-xs"
            />
          ) : (
            <FinanceStepModal
              financeForm={financeForm}
              handleFinanceChange={handleFinanceChange}
              loading={loading}
              handleFinanceSubmit={handleFinanceSubmit}
              setShowModal={setShowModal}
              fieldClassName="mb-1 h-8 text-sm px-2 py-1"
              labelClassName="mb-0 text-xs"
            />
          ))}
      </CardContent>
    </Card>
  );
};
