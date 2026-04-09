"use client";

import { useEffect } from "react";
import Button from "./Button";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

export default function SuccessModal({
  isOpen,
  onClose,
  title = "Success!",
  message = "Operation completed successfully.",
}: SuccessModalProps) {
  // Auto-dismiss after 3 seconds
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden animate-[scaleIn_0.3s_ease-out]">
        {/* Green accent bar */}
        <div className="h-1.5 bg-gradient-to-r from-emerald-400 to-green-500" />

        <div className="px-6 py-8 flex flex-col items-center text-center">
          {/* Success image */}
          <img
            src="/baba-success.png"
            alt="Success"
            className="w-36 h-36 rounded-full object-cover ring-4 ring-blue-200 bg-blue-100 shadow-lg mb-4"
          />

          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>

          {/* Message */}
          <p className="text-sm text-gray-500 leading-relaxed">{message}</p>

          {/* Dismiss button */}
          <Button color="emerald" size="lg" onClick={onClose} className="mt-6">
            OK
          </Button>

          {/* Auto-dismiss hint */}
          <p className="text-[11px] text-gray-300 mt-3">
            This will close automatically
          </p>
        </div>
      </div>
    </div>
  );
}
