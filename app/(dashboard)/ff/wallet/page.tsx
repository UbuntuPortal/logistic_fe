import { Copy, DollarSign, Landmark, Wallet, Lock, Search } from "lucide-react";

interface TransactionHistory {
  id: string;
  status: string;
  description: string;
  date: string;
  amount: number;
}

const transactionHistory: TransactionHistory[] = [
  {
    id: "TXN-789012",
    status: "completed",
    description: "Wallet Top-up",
    date: "Oct 26, 2023",
    amount: 500.0,
  },
  {
    id: "TXN-654321",
    status: "completed",
    description: "Shipment #A8D3F",
    date: "Oct 24, 2023",
    amount: 128.5,
  },
  {
    id: "TXN-345678",
    status: "completed",
    description: "Sent to VendorX",
    date: "Oct 22, 2023",
    amount: 350.0,
  },
  {
    id: "TXN-901234",
    status: "pending",
    description: "Refund for #C4E1G",
    date: "Oct 21, 2023",
    amount: 75.2,
  },
  {
    id: "TXN-567890",
    status: "failed",
    description: "Service Fee",
    date: "Oct 20, 2023",
    amount: 5.0,
  },
];

const getStatusClasses = (status: string) => {
  if (status === "completed") {
    return {
      bg: "bg-green-100",
      text: "text-green-600",
      badge: "bg-green-100 text-green-600",
    };
  } else if (status === "failed") {
    return {
      bg: "bg-red-100",
      text: "text-red-600",
      badge: "bg-red-100 text-red-600",
    };
  } else {
    return {
      bg: "bg-yellow-100",
      text: "text-yellow-600",
      badge: "bg-yellow-100 text-yellow-600",
    };
  }
};

const FFWallet = () => {
  return (
    <div className="relative h-screen overflow-hidden p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="mb-2 text-2xl font-black text-gray-900">My Wallet</h1>
          <p className="text-base font-normal text-gray-600">
            Manage your funds and view transaction history.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-8 lg:col-span-1">
            <div className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark flex flex-col gap-4 rounded-xl border p-6">
              <div className="flex flex-col gap-2">
                <p className="text-base font-medium leading-normal text-gray-600">
                  Current Balance
                </p>
                <p className="text-4xl font-bold leading-tight text-gray-900">
                  $1,250.75
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-base font-medium leading-normal text-gray-600">
                  Wallet Account Number
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-base text-xs font-semibold leading-tight tracking-wider text-gray-900">
                    ACCT-XYZ-123456789
                  </p>
                  <button
                    className="hover:text-primary"
                    title="Copy account number"
                  >
                    <span className="text-xl">
                      <Copy size={20} />
                    </span>
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark rounded-xl border p-6">
              <h2 className="mb-6 text-lg font-semibold leading-tight tracking-tight">
                Withdraw from Wallet
              </h2>
              <div className="flex flex-col gap-6">
                <label className="flex w-full flex-col">
                  <p className="pb-2 text-sm font-medium leading-normal text-gray-600">
                    Amount
                  </p>
                  <div className="border-border-light dark:border-border-dark flex w-full items-stretch rounded-lg border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary">
                    <div className="bg-background-light flex items-center justify-center rounded-l-lg pl-4">
                      <span className="pr-4">
                        <DollarSign size={15} />
                      </span>
                    </div>
                    <input
                      className="form-input bg-surface-light dark:bg-surface-dark placeholder:text-text-light-secondary/70 flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden border-0 p-3 text-xs font-normal leading-normal focus:outline-0 focus:ring-0"
                      placeholder="0.00"
                      value=""
                    />
                  </div>
                </label>
                <label className="flex w-full flex-col">
                  <p className="pb-2 text-sm font-medium leading-normal text-gray-600">
                    Destination Account
                  </p>
                  <div className="border-border-light dark:border-border-dark flex w-full items-stretch rounded-lg border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary">
                    <div className="bg-background-light flex items-center justify-center rounded-l-lg pl-4">
                      <span className="pr-4">
                        <Landmark size={15} />
                      </span>
                    </div>
                    <input
                      className="form-input bg-surface-light dark:bg-surface-dark placeholder:text-text-light-secondary/70 flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden border-0 p-3 text-xs font-normal leading-normal focus:outline-0 focus:ring-0"
                      placeholder="e.g., Checking **** 5678"
                      value=""
                    />
                  </div>
                </label>
                <button className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary/90 focus:outline-none focus:ring-4 focus:ring-primary/30">
                  <span className="">
                    <Wallet size={20} />
                  </span>
                  Withdraw Funds
                </button>
                <p className="flex items-center justify-center gap-1 text-center text-xs">
                  <span className="text-sm">
                    <Lock size={15} />
                  </span>
                  Secure transactions processed by Stripe.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark rounded-xl border p-6 lg:col-span-2">
            <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <h2 className="text-lg font-semibold leading-tight tracking-tight">
                Transaction History
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-auto">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2">
                    <Search size={15} />
                  </span>
                  <input
                    className="form-input bg-background-light border-border-light dark:border-border-dark w-full rounded-lg py-2 pl-10 pr-3 text-sm focus:border-primary focus:ring-primary sm:w-48"
                    placeholder="Search..."
                    type="text"
                  />
                </div>
                <select className="form-select bg-background-light border-border-light dark:border-border-dark rounded-lg p-2 text-sm focus:border-primary focus:ring-primary">
                  <option>All Types</option>
                  <option>Deposits</option>
                  <option>Withdrawals</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-border-light dark:border-border-dark border-b text-gray-600">
                  <tr>
                    <th className="p-3 text-sm font-semibold">Date</th>
                    <th className="p-3 text-sm font-semibold">
                      Transaction ID
                    </th>
                    <th className="p-3 text-sm font-semibold">Description</th>
                    <th className="p-3 text-right text-sm font-semibold">
                      Amount
                    </th>
                    <th className="p-3 text-center text-sm font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactionHistory.map(transaction => (
                    <tr
                      className="border-border-light dark:border-border-dark border-b"
                      key={transaction.id}
                    >
                      <td className="p-3 text-sm">{transaction.date}</td>
                      <td className="p-3 text-sm">{transaction.id}</td>
                      <td className="p-3 text-sm">{transaction.description}</td>
                      <td
                        className={`p-3 text-right text-sm font-medium ${getStatusClasses(transaction.status).text}`}
                      >
                        {transaction.status === "credit" ? "+" : "-"}$
                        {transaction.amount.toFixed(2)}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusClasses(transaction.status).badge}`}
                        >
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {/* Wallet-only Coming Soon overlay — covers only wallet page content */}
      <div className="absolute inset-0 z-40 flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/30 via-white/10 to-transparent backdrop-blur-sm dark:from-slate-900/30 dark:via-slate-900/10"
          aria-hidden="true"
        />
        <div className="border-border-light dark:border-border-dark z-10 mx-4 w-full max-w-2xl transform-gpu overflow-hidden rounded-2xl border bg-white/95 p-10 text-center shadow-2xl dark:bg-slate-900/95">
          <div className="mb-4 flex items-center justify-center">
            <span className="relative inline-flex items-center justify-center rounded-full bg-gradient-to-br from-primary/10 to-primary/5 p-4 text-primary">
              <span className="absolute -inset-2 animate-[spin_8s_linear_infinite] rounded-full bg-gradient-to-r from-primary/20 to-transparent opacity-60" />
              <Wallet size={36} />
            </span>
          </div>
          <h3 className="mb-2 text-3xl font-extrabold text-gray-900 dark:text-white">
            Wallet — Coming Soon
          </h3>
          <p className="mb-0 text-sm text-gray-600 dark:text-gray-300">
            We are polishing this experience — new wallet features will arrive
            soon.
          </p>
          <div className="mt-6 flex items-center justify-center">
            <div className="bg-surface-light dark:bg-surface-dark h-2 w-40 overflow-hidden rounded-full">
              <div className="h-2 w-1/2 animate-[pulse_2s_infinite] bg-gradient-to-r from-primary to-primary/60" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FFWallet;
