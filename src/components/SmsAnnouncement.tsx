"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { CHURCH_ROLES, ChurchRole } from "@/types/member";
import { useMembers } from "@/context/MembersContext";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, apiPath } from "@/lib/apiClient";
import { Visitor } from "@/types/visitor";
import { NewComer } from "@/types/newcomer";
import Button from "./Button";
import SuccessModal from "./SuccessModal";

const RECIPIENT_GROUPS = [
  ...CHURCH_ROLES.map((role) => ({ id: role, label: role })),
  { id: "Visitors" as const, label: "Visitors" },
  { id: "New Comers" as const, label: "New Comers" },
];

type RecipientGroup = ChurchRole | "Visitors" | "New Comers";

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return "263" + digits.slice(1);
  if (!digits.startsWith("263") && digits.length >= 9) return "263" + digits;
  return digits;
}

export default function SmsAnnouncement() {
  const { members } = useMembers();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [newcomers, setNewcomers] = useState<NewComer[]>([]);

  const loadContacts = useCallback(async () => {
    const [v, n] = await Promise.all([
      apiFetch<Visitor[]>("/api/visitors"),
      apiFetch<NewComer[]>("/api/newcomers"),
    ]);
    if (v.ok) setVisitors(v.data);
    if (n.ok) setNewcomers(n.data);
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void loadContacts();
  }, [authLoading, isAuthenticated, loadContacts]);

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [announcement, setAnnouncement] = useState("");
  const [selectedGroups, setSelectedGroups] = useState<RecipientGroup[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const recipientPhones = useMemo(() => {
    const set = new Set<string>();
    const churchRoleGroups = selectedGroups.filter((g) => g !== "Visitors" && g !== "New Comers") as ChurchRole[];
    const includeVisitors = selectedGroups.includes("Visitors");
    const includeNewComers = selectedGroups.includes("New Comers");

    for (const m of members) {
      if (churchRoleGroups.length === 0 && !includeVisitors && !includeNewComers) continue;
      const matchesRole = churchRoleGroups.some((role) => m.churchRoles.includes(role));
      if (matchesRole && m.cellphone) {
        const n = normalizePhone(m.cellphone);
        if (n.length >= 9) set.add(n);
      }
    }
    if (includeVisitors) {
      for (const v of visitors) {
        if (v.cellphone) {
          const n = normalizePhone(v.cellphone);
          if (n.length >= 9) set.add(n);
        }
      }
    }
    if (includeNewComers) {
      for (const nc of newcomers) {
        if (nc.cellphone) {
          const n = normalizePhone(nc.cellphone);
          if (n.length >= 9) set.add(n);
        }
      }
    }
    return Array.from(set);
  }, [members, selectedGroups, visitors, newcomers]);

  const toggleGroup = (group: RecipientGroup) => {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group],
    );
  };

  const selectAll = () => {
    if (selectedGroups.length === RECIPIENT_GROUPS.length) {
      setSelectedGroups([]);
    } else {
      setSelectedGroups(RECIPIENT_GROUPS.map((g) => g.id));
    }
  };

  const handleClear = () => {
    setDate(new Date().toISOString().split("T")[0]);
    setAnnouncement("");
    setSelectedGroups([]);
    setErrorMessage(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (selectedGroups.length === 0) {
      setErrorMessage("Please select at least one recipient group.");
      return;
    }
    if (recipientPhones.length === 0) {
      setErrorMessage("No phone numbers found for the selected groups.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch(apiPath("/api/sms/send"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: recipientPhones,
          text: announcement.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send SMS");
      setSuccessMessage(`SMS sent to ${recipientPhones.length} recipient(s) via Clickatell.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to send SMS");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">SMS Announcements</h2>
        <p className="text-sm text-gray-500 mt-1">
          Send announcements to church members, visitors, and new comers
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSend}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-teal-600 to-cyan-600 px-6 py-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Compose Announcement
              </h3>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Announcement <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all resize-none leading-relaxed"
                  placeholder="Type your announcement message here..."
                />
                <div className="flex justify-between mt-1.5">
                  <p className="text-xs text-gray-400">
                    {announcement.length} characters
                  </p>
                  {announcement.length > 160 && (
                    <p className="text-xs text-amber-600 font-medium">
                      {Math.ceil(announcement.length / 160)} SMS parts
                    </p>
                  )}
                </div>
              </div>

              {errorMessage && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              {selectedGroups.length > 0 && recipientPhones.length > 0 && (
                <p className="text-xs text-gray-500">
                  Will send to <span className="font-semibold text-teal-600">{recipientPhones.length}</span> unique phone number{recipientPhones.length > 1 ? "s" : ""}
                </p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <Button
                  color="emerald"
                  type="submit"
                  disabled={sending}
                  className="flex items-center gap-2"
                >
                  {sending ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      Send SMS
                    </>
                  )}
                </Button>
                <Button variant="secondary" type="button" onClick={handleClear} disabled={sending}>
                  Clear
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* Recipients Panel */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span className="text-sm font-semibold text-gray-800">Recipients</span>
              </div>
              <button
                type="button"
                onClick={selectAll}
                className="text-xs font-medium text-teal-600 hover:text-teal-800 transition-colors cursor-pointer"
              >
                {selectedGroups.length === RECIPIENT_GROUPS.length ? "Deselect All" : "Select All"}
              </button>
            </div>

            <div className="p-4 space-y-2">
              {RECIPIENT_GROUPS.map((group) => {
                const isSelected = selectedGroups.includes(group.id);
                const isSpecial = group.id === "Visitors" || group.id === "New Comers";
                return (
                  <label
                    key={group.id}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-all text-sm ${
                      isSelected
                        ? isSpecial
                          ? "bg-cyan-50 border-cyan-300 text-cyan-800"
                          : "bg-teal-50 border-teal-300 text-teal-800"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleGroup(group.id)}
                      className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500 accent-teal-600"
                    />
                    <span className="flex-1">{group.label}</span>
                    {isSpecial && (
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        isSelected ? "bg-cyan-200 text-cyan-700" : "bg-gray-100 text-gray-400"
                      }`}>
                        {group.id === "Visitors" ? "VIS" : "NEW"}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {selectedGroups.length > 0 && (
              <div className="px-5 py-3 bg-teal-50 border-t border-teal-100">
                <p className="text-xs font-medium text-teal-700">
                  {selectedGroups.length} group{selectedGroups.length > 1 ? "s" : ""} selected
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <SuccessModal
        isOpen={!!successMessage}
        onClose={() => setSuccessMessage(null)}
        title="SMS Sent!"
        message={successMessage || ""}
      />
    </div>
  );
}
