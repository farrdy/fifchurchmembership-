"use client";

import { NewComer } from "@/types/newcomer";
import { useState, useEffect } from "react";
import Button from "./Button";

interface NewComerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newcomer: Omit<NewComer, "id">) => void | Promise<void>;
  newcomer?: NewComer | null;
}

export default function NewComerModal({
  isOpen,
  onClose,
  onSave,
  newcomer,
}: NewComerModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    cellphone: "",
    email: "",
    address: "",
    dateJoined: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    if (newcomer) {
      setFormData({
        name: newcomer.name,
        surname: newcomer.surname,
        cellphone: newcomer.cellphone,
        email: newcomer.email,
        address: newcomer.address,
        dateJoined: newcomer.dateJoined,
      });
    } else {
      setFormData({
        name: "",
        surname: "",
        cellphone: "",
        email: "",
        address: "",
        dateJoined: new Date().toISOString().split("T")[0],
      });
    }
  }, [newcomer, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-4 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {newcomer ? "Edit New Comer" : "Add New Comer"}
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                placeholder="Enter name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Surname <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.surname}
                onChange={(e) =>
                  setFormData({ ...formData, surname: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                placeholder="Enter surname"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cellphone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={formData.cellphone}
              onChange={(e) =>
                setFormData({ ...formData, cellphone: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
              placeholder="Enter cellphone number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
              placeholder="Enter email address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all resize-none"
              placeholder="Enter home address"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date Joined <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.dateJoined}
              onChange={(e) =>
                setFormData({ ...formData, dateJoined: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button color="emerald" type="submit">
              {newcomer ? "Update New Comer" : "Add New Comer"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
