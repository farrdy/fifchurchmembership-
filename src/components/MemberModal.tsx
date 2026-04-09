"use client";

import { Member, MaritalStatus, ChurchRole, CHURCH_ROLES, MARITAL_STATUSES } from "@/types/member";
import { CellGroup } from "@/types/cellgroup";
import { useState, useEffect, useRef } from "react";
import Button from "./Button";

interface MemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (member: Omit<Member, "id">) => void | Promise<void>;
  member?: Member | null;
  cellGroups?: CellGroup[];
}

export default function MemberModal({
  isOpen,
  onClose,
  onSave,
  member,
  cellGroups = [],
}: MemberModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    cellphone: "",
    homeAddress: "",
    maritalStatus: "Single" as MaritalStatus,
    churchRoles: [] as ChurchRole[],
    cellGroupId: undefined as string | undefined,
  });

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name,
        surname: member.surname,
        email: member.email,
        cellphone: member.cellphone,
        homeAddress: member.homeAddress,
        maritalStatus: member.maritalStatus,
        churchRoles: [...member.churchRoles],
        cellGroupId: member.cellGroupId,
      });
      setPhotoPreview(member.photo);
    } else {
      setFormData({
        name: "",
        surname: "",
        email: "",
        cellphone: "",
        homeAddress: "",
        maritalStatus: "Single",
        churchRoles: [],
        cellGroupId: undefined,
      });
      setPhotoPreview(null);
    }
  }, [member, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ ...formData, photo: photoPreview || "" });
    onClose();
  };

  const handleRoleToggle = (role: ChurchRole) => {
    setFormData((prev) => ({
      ...prev,
      churchRoles: prev.churchRoles.includes(role)
        ? prev.churchRoles.filter((r) => r !== role)
        : [...prev.churchRoles, role],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {member ? "Edit Member" : "Add New Member"}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Photo Upload */}
          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-full bg-indigo-50 border-2 border-dashed border-indigo-300 flex items-center justify-center overflow-hidden cursor-pointer hover:border-indigo-500 transition-colors shrink-0"
              onClick={() => fileInputRef.current?.click()}
            >
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover rounded-full" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">Profile Photo</p>
              <p className="text-xs text-gray-400 mt-0.5">Click to upload or a random avatar will be assigned</p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                >
                  Upload image
                </button>
                {photoPreview && (
                  <button
                    type="button"
                    onClick={() => { setPhotoPreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                    className="text-xs font-medium text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="Enter surname"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="Enter email address"
            />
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="Enter cellphone number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Home Address
            </label>
            <textarea
              value={formData.homeAddress}
              onChange={(e) =>
                setFormData({ ...formData, homeAddress: e.target.value })
              }
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
              placeholder="Enter home address"
            />
          </div>

          {/* Marital Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Marital Status <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.maritalStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  maritalStatus: e.target.value as MaritalStatus,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
            >
              {MARITAL_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Cell Group - Optional */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cell Group
            </label>
            <select
              value={formData.cellGroupId ?? ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  cellGroupId: e.target.value ? e.target.value : undefined,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
            >
              <option value="">-- No Cell Group --</option>
              {cellGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name} — {group.location}
                </option>
              ))}
            </select>
          </div>

          {/* Church Roles - Checkboxes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Church Roles
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CHURCH_ROLES.map((role) => (
                <label
                  key={role}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border cursor-pointer transition-all text-sm ${
                    formData.churchRoles.includes(role)
                      ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                      : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.churchRoles.includes(role)}
                    onChange={() => handleRoleToggle(role)}
                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600"
                  />
                  {role}
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {member ? "Update Member" : "Add Member"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
