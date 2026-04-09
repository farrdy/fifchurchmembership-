"use client";

import { Tithe } from "@/types/tithe";
import Button from "./Button";

interface TitheViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  tithe: Tithe | null;
}

export default function TitheViewModal({
  isOpen,
  onClose,
  tithe,
}: TitheViewModalProps) {
  if (!isOpen || !tithe) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const paymentBadgeColor: Record<string, string> = {
    Cash: "bg-green-100 text-green-700",
    EcoCash: "bg-blue-100 text-blue-700",
    "Bank Transfer": "bg-purple-100 text-purple-700",
    Online: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 pt-6 pb-10 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Tithe Details</h2>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Amount highlight */}
        <div className="flex justify-center -mt-7 relative z-10 shrink-0">
          <div className="bg-white rounded-xl shadow-lg px-8 py-4 border border-gray-100 text-center">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Amount</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {formatCurrency(tithe.amount)}
            </p>
          </div>
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="px-6 pt-5 pb-6 space-y-4">
            {/* Full Name */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Full Name</p>
                <p className="text-sm text-gray-800 font-medium mt-0.5">{tithe.fullName}</p>
              </div>
            </div>

            {/* Date Paid */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Date Paid</p>
                <p className="text-sm text-gray-800 mt-0.5">{formatDate(tithe.datePaid)}</p>
              </div>
            </div>

            {/* Payment Mode */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Payment Mode</p>
                <span className={`inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentBadgeColor[tithe.paymentMode] || "bg-gray-100 text-gray-700"}`}>
                  {tithe.paymentMode}
                </span>
              </div>
            </div>

            {/* Receipt Number */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Receipt Number</p>
                <p className="text-sm text-gray-800 font-mono mt-0.5">{tithe.receiptNumber}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end shrink-0">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
