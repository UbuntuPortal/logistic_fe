import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  /*CardTitle*/ CardContent,
} from "@/components/ui/card";
import { FiPlus, FiX } from "react-icons/fi";
import { FaTruck, FaMoneyBillWave } from "react-icons/fa";

interface WorkflowStepsProps {
  workflowId: string;
}

const logisticSteps: Array<{ label: string; status: string }> = [];
const financeSteps: Array<{ label: string; status: string }> = [];

export const WorkflowSteps: React.FC<WorkflowStepsProps> = (
  {
    /*workflowId*/
  }
) => {
  const [activeTab, setActiveTab] = useState<"logistic" | "finance">(
    "logistic"
  );
  const [showModal, setShowModal] = useState(false);
  const [vendors, setVendors] = useState<Array<{ id: string; name: string }>>(
    []
  );
  const [token, setToken] = useState<string>("");

  useEffect(() => {
    // Get token from sessionStorage (or localStorage, or context)
    const session =
      typeof window !== "undefined"
        ? window.sessionStorage.getItem("token")
        : "";
    if (session) {
      setToken(session);
      console.log("Token from sessionStorage:", session);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    const fetchVendors = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/vendors/create/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (res.ok) {
          const data = await res.json();
          setVendors(data.vendors || []);
        }
      } catch {
        // handle error silently
      }
    };
    fetchVendors();
  }, [token]);

  const steps = activeTab === "logistic" ? logisticSteps : financeSteps;

  return (
    <Card>
      <CardHeader>
        <div className="flex gap-2 mb-2 justify-center items-center">
          <button
            className={`px-3 py-1 rounded text-sm font-medium flex items-center gap-2 border ${
              activeTab === "logistic"
                ? "bg-blue-100 text-blue-700 border-blue-300"
                : "bg-gray-100 text-gray-600 border-gray-300"
            }`}
            onClick={() => setActiveTab("logistic")}
          >
            <FaTruck className="text-blue-700" />
            Logistic Step
          </button>
          <button
            className={`px-3 py-1 rounded text-sm font-medium flex items-center gap-2 border ${
              activeTab === "finance"
                ? "bg-blue-100 text-blue-700 border-blue-300"
                : "bg-gray-100 text-gray-600 border-gray-300"
            }`}
            onClick={() => setActiveTab("finance")}
          >
            <FaMoneyBillWave className="text-blue-700" />
            Finance Step
          </button>
        </div>
      </CardHeader>
      <CardContent className="space flex flex-col items-center justify-center">
        <div className="flex justify-between text-sm w-full">
          {/* <span className="text-gray-600">Workflow ID</span>
          <span className="font-mono bg-gray-100 px-2 py-1 rounded">
            {workflowId}
          </span> */}
        </div>
        <div className="space-y-2 mt-2 w-full flex flex-col items-center">
          {steps.length === 0 ? (
            <>
              <div className="text-gray-400 text-sm mb-2">
                No steps available.
              </div>
              <button
                className="px-4 py-2 text-green-600 rounded font-semibold hover:bg-green-50 transition flex items-center gap-2"
                onClick={() => setShowModal(true)}
              >
                <FiPlus className="text-green-600 text-lg" />
                ADD NEW STEP
              </button>
            </>
          ) : (
            steps.map((step) => (
              <div key={step.label} className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    step.status === "completed" ? "bg-green-500" : "bg-gray-300"
                  }`}
                />
                <span className="text-gray-700">{step.label}</span>
                <span
                  className={`text-xs ml-2 ${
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
          <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4">
            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg border border-gray-100 animate-in fade-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
                aria-label="Close modal"
              >
                <FiX className="h-5 w-5" />
              </button>

              <div className="px-6 pt-6 pb-2 border-b">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 uppercase tracking-wide">
                    {activeTab === "logistic" ? "Logistic" : "Finance"}
                  </span>
                  <span>Add New Step</span>
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Provide the details below to register a new workflow step.
                </p>
              </div>

              <form className="px-6 py-5 space-y-3">
                {activeTab === "logistic" ? (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        Name
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. Customs Clearance"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        className="w-full resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="Brief description of this step"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        LSP
                      </label>
                      <select
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Select vendor
                        </option>
                        {vendors.map((vendor) => (
                          <option key={vendor.id} value={vendor.id}>
                            {vendor.name}
                          </option>
                        ))}
                      </select>
                      {vendors.length === 0 && (
                        <div className="mt-2 text-green-700 text-sm font-bold bg-green-50 px-3 py-2 rounded text-center w-full shadow-sm border border-green-200 cursor-pointer">
                          No vendors found. Create vendor
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        Estimated Duration
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. 3 days"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        Start Alert (Days Before)
                      </label>
                      <input
                        type="number"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. 2"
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
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-400"
                          />{" "}
                          Email
                        </label>
                        <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                          <input
                            type="checkbox"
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
                      <label className="text-sm font-bold text-black tracking-wide">
                        Name
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. Step Name"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        Finance Category
                      </label>
                      <div className="grid grid-cols-3 gap-3 mt-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-full px-3 py-2 cursor-pointer transition-colors hover:bg-gray-50">
                          <input
                            type="radio"
                            name="finance_category"
                            value="Custom duty"
                            className="accent-blue-600"
                          />{" "}
                          Custom duty
                        </label>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-full px-3 py-2 cursor-pointer transition-colors hover:bg-gray-50">
                          <input
                            type="radio"
                            name="finance_category"
                            value="Freight"
                            className="accent-blue-600"
                          />{" "}
                          Freight
                        </label>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-full px-3 py-2 cursor-pointer transition-colors hover:bg-gray-50">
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
                      <label className="text-sm font-bold text-black tracking-wide">
                        Amount (USD)
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. 1200 USD"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        Reminder (Days Before)
                      </label>
                      <input
                        type="number"
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="e.g. 5"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-bold text-black tracking-wide">
                        Auto Remind
                      </label>
                      <div className="flex items-center h-full">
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
                  >
                    Save Step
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
