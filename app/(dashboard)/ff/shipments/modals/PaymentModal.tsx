import { useState } from "react";
import { X } from "lucide-react";
import Image from "next/image";

// Interface for the payment data
interface PaymentFormData {
  paymentType?: string;
  amountPaid?: string;
  email?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  rememberMe?: boolean;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}

function Modal({ isOpen, onClose, children, title }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black bg-opacity-25"
        onClick={onClose}
      ></div>
      <div className="relative z-10 w-full max-w-md rounded-lg border-2 border-blue-300 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="flex-1 text-center text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-800"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PaymentFormData) => void;
}

export function RecordPaymentModal({
  isOpen,
  onClose,
  onSubmit,
}: RecordPaymentModalProps) {
  const [paymentType, setPaymentType] = useState("");
  const [amountPaid, setAmountPaid] = useState("");

  const handleSubmit = () => {
    onSubmit({ paymentType, amountPaid });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Record Payment">
      <p className="mb-2 text-sm text-gray-600">
        Record payment made to the vendor
      </p>

      <div className="mb-2">
        <label className="mb-2 block text-sm font-medium">Payment Type</label>
        <div className="relative">
          <select
            className="w-full appearance-none rounded-md border border-gray-300 p-3 pr-10"
            value={paymentType}
            onChange={e => setPaymentType(e.target.value)}
          >
            <option value="" disabled>
              Please Enter
            </option>
            <option value="credit">Credit Card</option>
            <option value="bank">Bank Transfer</option>
            <option value="cash">Cash</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <svg
              className="h-5 w-5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="mb-2">
        <label className="mb-2 block text-sm font-medium">Amount Paid</label>
        <div className="flex">
          <input
            type="text"
            className="w-full rounded-l-md border border-gray-300 p-3"
            placeholder="Please Enter"
            value={amountPaid}
            onChange={e => setAmountPaid(e.target.value)}
          />
          <div className="relative">
            <select className="appearance-none rounded-r-md border border-l-0 border-gray-300 bg-white p-3 pr-10">
              <option value="usd">USD ($)</option>
              <option value="eur">EUR (€)</option>
              <option value="gbp">GBP (£)</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-2">
        <label className="mb-2 block text-sm font-medium">
          Payment Receipt{" "}
          <span className="text-xs text-gray-400">Optional</span>
        </label>
        <div className="rounded-md border-2 border-gray-300 p-2 text-center">
          <div className="mb-2 flex justify-center">
            <div className="relative mx-auto mb-2 h-12 w-12">
              <div className="absolute -bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full text-white">
                <Image
                  src="/icons/downloadimg.svg"
                  alt="downloading"
                  width={32}
                  height={40}
                />
              </div>
            </div>
          </div>
          <p className="mb-1 text-sm text-[#A5C4D4]">
            Drag your file to upload
          </p>
          <button className="text-sm text-[#A5C4D4] underline">
            Select File
          </button>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        className="w-full rounded-md bg-[#A5C4D4] p-3 font-medium text-white transition-colors hover:bg-[#A5C4D4]"
      >
        RECORD PAYMENT
      </button>
    </Modal>
  );
}

interface MakePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PaymentFormData) => void;
}

export function MakePaymentModal({
  isOpen,
  onClose,
  onSubmit,
}: MakePaymentModalProps) {
  const [email, setEmail] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = () => {
    onSubmit({ email, cardNumber, expiry, cvc, rememberMe });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Payment">
      <p className="mb-6 text-sm text-gray-600">
        Record payment made to the vendor
      </p>

      <div className="mb-4">
        <input
          type="email"
          className="w-full rounded-md border border-gray-300 p-3"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </div>

      <div className="mb-4">
        <input
          type="text"
          className="w-full rounded-md border border-gray-300 p-3"
          placeholder="Card Number"
          value={cardNumber}
          onChange={e => setCardNumber(e.target.value)}
        />
      </div>

      <div className="mb-4 flex gap-4">
        <input
          type="text"
          className="w-full rounded-md border border-gray-300 p-3"
          placeholder="MM/YY"
          value={expiry}
          onChange={e => setExpiry(e.target.value)}
        />
        <input
          type="text"
          className="w-full rounded-md border border-gray-300 p-3"
          placeholder="CVC"
          value={cvc}
          onChange={e => setCvc(e.target.value)}
        />
      </div>

      <div className="mb-6 flex items-center">
        <input
          type="checkbox"
          id="remember-me"
          className="h-4 w-4 rounded border-gray-300 text-blue-300"
          checked={rememberMe}
          onChange={e => setRememberMe(e.target.checked)}
        />
        <label htmlFor="remember-me" className="ml-2 text-sm text-gray-600">
          Remember me
        </label>
      </div>

      <button
        onClick={handleSubmit}
        className="w-full rounded-md bg-[#A5C4D4] p-3 font-medium text-white transition-colors hover:bg-[#A5C4D4]"
      >
        PAY $US
      </button>
    </Modal>
  );
}
