import { SendHorizontal, ArrowDown, ArrowUp, BanknoteIcon } from "lucide-react";

interface TransactionHistory {
  id: string;
  type: string;
  description: string;
  date: string;
  amount: number;
}

const transactionHistory: TransactionHistory[] = [
  {
    id: "TXN-789012",
    type: "credit",
    description: "Wallet Top-up",
    date: "Oct 26, 2023",
    amount: 500.0,
  },
  {
    id: "TXN-654321",
    type: "debit",
    description: "Shipment #A8D3F",
    date: "Oct 24, 2023",
    amount: 128.5,
  },
  {
    id: "TXN-345678",
    type: "debit",
    description: "Sent to VendorX",
    date: "Oct 22, 2023",
    amount: 350.0,
  },
  {
    id: "TXN-901234",
    type: "pending",
    description: "Refund for #C4E1G",
    date: "Oct 21, 2023",
    amount: 75.2,
  },
  {
    id: "TXN-567890",
    type: "debit",
    description: "Service Fee",
    date: "Oct 20, 2023",
    amount: 5.0,
  },
];

const transactionType = (type: string) => {
  if (type === "credit") {
    return "text-green";
  } else if (type === "debit") {
    return "text-red";
  } else {
    return "text-yellow";
  }
};

const Wallet = () => {
  return (
    <div className="flex-1 p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="mb-2 text-2xl font-black text-gray-900">My Wallet</h1>
          <p className="text-base font-normal text-gray-600">
            Manage your funds and view transaction history.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-8 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium uppercase tracking-wider text-gray-600">
                    Current Balance
                  </p>
                  <p className="text-4xl font-bold text-gray-900">$1,234.56</p>
                  <p className="text-sm font-normal text-gray-600">
                    Last updated: Just now
                  </p>
                </div>
                <button className="flex h-10 min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-5 text-sm font-medium text-white shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
                  <span className="mr-2 text-base">
                    <BanknoteIcon />
                  </span>
                  <span className="truncate">Fund Wallet</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="border-b border-slate-200 px-6 pb-3 pt-5 text-[22px] font-bold tracking-[-0.015em] text-gray-900 dark:border-slate-800">
                Send Money
              </h2>
              <div className="p-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <label className="col-span-1 flex flex-col">
                    <p className="pb-2 text-sm font-medium text-gray-900 dark:text-slate-300">
                      Recipient Account Number
                    </p>
                    <input
                      className="form-input bg-background-light flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border border-[#cfdbe7] p-3 text-sm font-normal text-gray-900 placeholder:text-gray-600 focus:border-primary focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800"
                      placeholder="Enter account number"
                      value=""
                    />
                  </label>
                  <label className="col-span-1 flex flex-col">
                    <p className="pb-2 text-sm font-medium text-gray-900 dark:text-slate-300">
                      Amount (USD)
                    </p>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <span className="text-gray-600">$</span>
                      </div>
                      <input
                        className="form-input bg-background-light flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border border-[#cfdbe7] p-3 pl-7 text-sm font-normal text-gray-900 placeholder:text-gray-600 focus:border-primary focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800"
                        placeholder="0.00"
                        value=""
                      />
                    </div>
                  </label>
                </div>
                <button className="mt-6 flex h-10 w-full min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-5 text-sm font-medium text-white shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 dark:focus:ring-offset-slate-900 sm:w-auto">
                  <span className="mr-2 text-base">
                    <SendHorizontal />
                  </span>
                  <span className="truncate">Send Money</span>
                </button>
              </div>
            </div>
          </div>
          <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-1">
            <h2 className="border-b border-slate-200 px-6 pb-3 pt-5 text-lg font-bold text-gray-900 dark:border-slate-800">
              Transaction History
            </h2>
            <div className="flex flex-col space-y-4 p-4">
              {transactionHistory.map((transaction: TransactionHistory) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${transactionType(transaction.type)}-100`}
                    >
                      <span
                        className={`${transactionType(transaction.type)}-600`}
                      >
                        {transaction.type === "credit" ? (
                          <ArrowUp />
                        ) : (
                          <ArrowDown />
                        )}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {transaction.description}
                      </p>
                      <p className="text-sm text-gray-600">
                        {transaction.date}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`font-semibold ${transactionType(transaction.type)}-600`}
                  >
                    {transaction.type === "credit" ? "+" : "-"}$
                    {transaction.amount.toFixed(2)}
                  </p>
                </div>
              ))}
              <div className="mt-auto border-t border-slate-200 p-4 dark:border-slate-800">
                <button className="w-full text-sm font-semibold text-primary hover:underline">
                  View All Transactions
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
