"use client";

import { Tithe, PaymentMode, PAYMENT_MODES } from "@/types/tithe";
import { Member } from "@/types/member";
import { useState, useEffect } from "react";
import Button from "./Button";

interface TitheModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tithe: Omit<Tithe, "id" | "receiptNumber">) => void | Promise<void>;
  tithe?: Tithe | null;
  members: Member[];
}

export default function TitheModal({
  isOpen,
  onClose,
  onSave,
  tithe,
  members,
}: TitheModalProps) {
  const [formData, setFormData] = useState({
    memberId: "" as string,
    fullName: "",
    datePaid: new Date().toISOString().split("T")[0],
    amount: "",
    paymentMode: "Cash" as PaymentMode,
  });

  useEffect(() => {
    if (tithe) {
      setFormData({
        memberId: String(tithe.memberId),
        fullName: tithe.fullName,
        datePaid: tithe.datePaid,
        amount: tithe.amount.toString(),
        paymentMode: tithe.paymentMode,
      });
    } else {
      setFormData({
        memberId: "",
        fullName: "",
        datePaid: new Date().toISOString().split("T")[0],
        amount: "",
        paymentMode: "Cash",
      });
    }
  }, [tithe, isOpen]);

  if (!isOpen) return null;

  const handleMemberChange = (memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    setFormData({
      ...formData,
      memberId,
      fullName: member ? `${member.name} ${member.surname}` : "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      memberId: formData.memberId,
      fullName: formData.fullName,
      datePaid: formData.datePaid,
      amount: parseFloat(formData.amount),
      paymentMode: formData.paymentMode,
    });
    onClose();
  };

  const sortedMembers = [...members].sort((a, b) =>
    `${a.name} ${a.surname}`.localeCompare(`${b.name} ${b.surname}`)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {tithe ? "Edit Tithe" : "Record New Tithe"}
            </h2>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.memberId || ""}
              onChange={(e) => handleMemberChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
            >
              <option value="">-- Select a Member --</option>
              {sortedMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.surname}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Paid <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.datePaid}
                onChange={(e) =>
                  setFormData({ ...formData, datePaid: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount (USD) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Mode <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.paymentMode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  paymentMode: e.target.value as PaymentMode,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
            >
              {PAYMENT_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">
              Receipt Number
            </p>
            <p className="text-sm text-gray-600 mt-0.5 font-mono">
              {tithe ? tithe.receiptNumber : "Auto-generated on save"}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {tithe ? "Update Tithe" : "Record Tithe"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
