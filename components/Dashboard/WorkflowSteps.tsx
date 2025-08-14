import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  /*CardTitle*/ CardContent,
} from "@/components/ui/card";
import { FiPlus, FiX } from "react-icons/fi";
import { FaTruck, FaMoneyBillWave } from "react-icons/fa";
import { useSession } from "next-auth/react";
import axios from "axios";

interface WorkflowStepsProps {
  workflowId: string;
}

const logisticSteps: Array<{ label: string; status: string }> = [];
const financeSteps: Array<{ label: string; status: string }> = [];

export const WorkflowSteps: React.FC<WorkflowStepsProps> = ({ workflowId }) => {
  const { data: session } = useSession();
  const token = session?.user?.accessToken;
  const [activeTab, setActiveTab] = useState<"logistic" | "finance">(
    "logistic"
  );
  const [showModal, setShowModal] = useState(false);
  const [vendors, setVendors] = useState<Array<{ id: string; name: string }>>(
    []
  );

  useEffect(() => {
    if (!token) return;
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
        setVendors(res.data.vendors || []);
      } catch {
        // handle error silently
      }
    };
    fetchVendors();
  }, [token]);

  // Form state for logistic step
  const [logisticForm, setLogisticForm] = useState({
    name: "",
    description: "",
    estimatedDurationValue: "",
    estimatedDurationUnit: "days",
    logistics_service_provider: "",
    startAlertDaysBefore: "",
    notifyEmail: false,
    notifySms: false,
  });
  const [loading, setLoading] = useState(false);

  // Handle input changes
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

  // Submit handler
  const handleLogisticSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const estimated_duration = `${logisticForm.estimatedDurationValue} ${logisticForm.estimatedDurationUnit}`;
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
      setShowModal(false);
      // Optionally reset form and refresh steps
    } catch {
      // Optionally show error
    } finally {
      setLoading(false);
    }
  };

  // DRY: Vendor select options
  const renderVendorOptions = () => {
    if (vendors.length === 0) {
      return <option value="default">Default Vendor</option>;
    }
    return vendors.map(vendor => (
      <option key={vendor.id} value={vendor.id}>
        {vendor.name}
      </option>
    ));
  };

  const steps = activeTab === "logistic" ? logisticSteps : financeSteps;

  return (
    <Card>
      <CardHeader>
        <div className="mb-2 flex items-center justify-center gap-2">
          <button
            className={`flex items-center gap-2 rounded border px-3 py-1 text-sm font-medium ${
              activeTab === "logistic"
                ? "border-blue-300 bg-blue-100 text-blue-700"
                : "border-gray-300 bg-gray-100 text-gray-600"
            }`}
            onClick={() => setActiveTab("logistic")}
          >
            <FaTruck className="text-blue-700" />
            Logistic Step
          </button>
          <button
            className={`flex items-center gap-2 rounded border px-3 py-1 text-sm font-medium ${
              activeTab === "finance"
                ? "border-blue-300 bg-blue-100 text-blue-700"
                : "border-gray-300 bg-gray-100 text-gray-600"
            }`}
            onClick={() => setActiveTab("finance")}
          >
            <FaMoneyBillWave className="text-blue-700" />
            Finance Step
          </button>
        </div>
      </CardHeader>
      <CardContent className="space flex flex-col items-center justify-center">
        <div className="flex w-full justify-between text-sm">
          {/* <span className="text-gray-600">Workflow ID</span>
          <span className=" bg-gray-100 px-2 py-1 rounded">
            {workflowId}
          </span> */}
        </div>
        <div className="mt-2 flex w-full flex-col items-center space-y-2">
          {steps.length === 0 ? (
            <>
              <div className="mb-2 text-sm text-gray-400">
                No steps available.
              </div>
              <button
                className="flex items-center gap-2 rounded px-4 py-2 font-semibold text-green-600 transition hover:bg-green-50"
                onClick={() => setShowModal(true)}
              >
                <FiPlus className="text-lg text-green-600" />
                ADD NEW STEP
              </button>
            </>
          ) : (
            steps.map(step => (
              <div key={step.label} className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    step.status === "completed" ? "bg-green-500" : "bg-gray-300"
                  }`}
                />
                <span className="text-gray-700">{step.label}</span>
                <span
                  className={`ml-2 text-xs ${
                    step.status === "completed"
                      ? "text-green-600"
                      : "text-gray-400"
                  }`}
                >
                  {step.status.charAt(0).toUpperCase() + step.status.slice(1)}
                </span>
              </div>
            ))
          )}
        </div>
        {/* Modal for adding a new step */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-100 bg-white shadow-xl duration-150 animate-in fade-in zoom-in">
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="absolute right-3 top-3 text-gray-400 transition hover:text-gray-600"
                aria-label="Close modal"
              >
                <FiX className="h-5 w-5" />
              </button>

              <div className="border-b px-6 pb-2 pt-6">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-blue-600">
                    {activeTab === "logistic" ? "Logistic" : "Finance"}
                  </span>
                  <span>Add New Step</span>
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Provide the details below to register a new workflow step.
                </p>
              </div>

              <form
                className="space-y-3 px-6 py-5"
                onSubmit={handleLogisticSubmit}
              >
                {activeTab === "logistic" ? (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
                        Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={logisticForm.name}
                        onChange={handleLogisticChange}
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. Customs Clearance"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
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
                      <label className="text-sm font-bold tracking-wide text-black">
                        LSP
                      </label>
                      <select
                        name="logistics_service_provider"
                        value={logisticForm.logistics_service_provider}
                        onChange={handleLogisticChange}
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        required
                      >
                        <option value="" disabled>
                          Select vendor
                        </option>
                        {renderVendorOptions()}
                      </select>
                      {vendors.length === 0 && (
                        <>
                          <div className="mt-2 w-full cursor-pointer rounded border border-green-200 bg-green-50 px-3 py-2 text-center text-sm font-bold text-green-700 shadow-sm">
                            No vendors found. Create vendor
                          </div>
                        </>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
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
                      <label className="text-sm font-bold tracking-wide text-black">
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
                      <label className="text-sm font-bold tracking-wide text-black">
                        Notifications
                      </label>
                      <div className="flex gap-4 rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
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
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
                        Name
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. Step Name"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
                        Finance Category
                      </label>
                      <div className="mt-2 grid grid-cols-3 gap-3">
                        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
                          <input
                            type="radio"
                            name="finance_category"
                            value="Custom duty"
                            className="accent-blue-600"
                          />{" "}
                          Custom duty
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
                          <input
                            type="radio"
                            name="finance_category"
                            value="Freight"
                            className="accent-blue-600"
                          />{" "}
                          Freight
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
                          <input
                            type="radio"
                            name="finance_category"
                            value="Cargo"
                            className="accent-blue-600"
                          />{" "}
                          Cargo
                        </label>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
                        Amount (USD)
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. 1200 USD"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
                        Reminder (Days Before)
                      </label>
                      <input
                        type="number"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. 5"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold tracking-wide text-black">
                        Auto Remind
                      </label>
                      <div className="flex h-full items-center">
                        <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-400"
                          />{" "}
                          Enable
                        </label>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-end gap-3 border-t pt-4">
                  <button
                    type="button"
                    className="rounded-md px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-800"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-md border border-green-200 bg-green-50 px-5 py-2 text-sm font-semibold text-green-700 shadow-sm transition hover:bg-green-100"
                    disabled={loading}
                  >
                    {loading ? "Saving..." : "Save Step"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
