"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Tithe } from "@/types/tithe";
import { useMembers } from "@/context/MembersContext";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/apiClient";
import Pagination from "./Pagination";
import TitheModal from "./TitheModal";
import TitheViewModal from "./TitheViewModal";
import SuccessModal from "./SuccessModal";
import Button from "./Button";

const ITEMS_PER_PAGE = 8;

function generateReceiptNumber(existingTithes: Tithe[]): string {
  const maxNum = existingTithes.reduce((max, t) => {
    const num = parseInt(t.receiptNumber.replace("RCT-", ""), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `RCT-${String(maxNum + 1).padStart(5, "0")}`;
}

export default function TithingTable() {
  const { members } = useMembers();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [tithes, setTithes] = useState<Tithe[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTithe, setEditingTithe] = useState<Tithe | null>(null);
  const [viewingTithe, setViewingTithe] = useState<Tithe | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  const refreshTithes = useCallback(async () => {
    const res = await apiFetch<Tithe[]>("/api/tithes");
    if (res.ok) setTithes(res.data);
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void refreshTithes();
  }, [authLoading, isAuthenticated, refreshTithes]);

  // Group tithes by member: one row per member, sorted newest-first within each
  const memberGroups = useMemo(() => {
    const map: Record<string, Tithe[]> = {};
    for (const t of tithes) {
      const key = String(t.memberId);
      if (!map[key]) map[key] = [];
      map[key].push(t);
    }
    for (const key of Object.keys(map)) {
      map[key].sort(
        (a, b) => new Date(b.datePaid).getTime() - new Date(a.datePaid).getTime()
      );
    }

    const groups = Object.values(map).map((entries) => ({
      memberId: entries[0].memberId,
      fullName: entries[0].fullName,
      latest: entries[0],
      entries,
      total: entries.reduce((sum, t) => sum + t.amount, 0),
    }));

    groups.sort(
      (a, b) => new Date(b.latest.datePaid).getTime() - new Date(a.latest.datePaid).getTime()
    );

    return groups;
  }, [tithes]);

  const toggleMemberExpand = (memberId: string) => {
    setExpandedMemberId((prev) => (prev === memberId ? null : memberId));
  };

  const filteredGroups = useMemo(() => {
    if (!searchTerm.trim()) return memberGroups;
    const q = searchTerm.toLowerCase().trim();
    return memberGroups.filter(
      (g) =>
        g.fullName.toLowerCase().includes(q) ||
        g.entries.some((t) => t.receiptNumber.toLowerCase().includes(q))
    );
  }, [memberGroups, searchTerm]);

  const totalPages = Math.ceil(filteredGroups.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentGroups = filteredGroups.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleAddNew = () => {
    setEditingTithe(null);
    setIsModalOpen(true);
  };

  const handleEdit = (tithe: Tithe) => {
    setEditingTithe(tithe);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tithe record?")) return;
    const res = await apiFetch(`/api/tithes/${id}`, { method: "DELETE" });
    if (!res.ok) {
      alert(res.error);
      return;
    }
    await refreshTithes();
    const updated = tithes.filter((t) => t.id !== id);
    const uniqueMembers = new Set(updated.map((t) => t.memberId)).size;
    const newTotal = Math.ceil(uniqueMembers / ITEMS_PER_PAGE);
    if (currentPage > newTotal && newTotal > 0) {
      setCurrentPage(newTotal);
    }
  };

  const handleSave = async (data: Omit<Tithe, "id" | "receiptNumber">) => {
    if (editingTithe) {
      const res = await apiFetch<Tithe>(`/api/tithes/${editingTithe.id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...data,
          receiptNumber: editingTithe.receiptNumber,
        }),
      });
      if (!res.ok) {
        alert(res.error);
        return;
      }
      setSuccessMessage(
        `Tithe for ${data.fullName} has been updated successfully.`
      );
    } else {
      const receiptNumber = generateReceiptNumber(tithes);
      const res = await apiFetch<Tithe>("/api/tithes", {
        method: "POST",
        body: JSON.stringify({
          ...data,
          receiptNumber,
        }),
      });
      if (!res.ok) {
        alert(res.error);
        return;
      }
      setExpandedMemberId(data.memberId);
      setSuccessMessage(
        `Tithe for ${data.fullName} recorded. Receipt: ${receiptNumber}`
      );
    }
    await refreshTithes();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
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

  const closeSuccessModal = useCallback(() => setSuccessMessage(null), []);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tithing</h2>
          <p className="text-sm text-gray-500 mt-1">
            Track tithes and financial contributions
          </p>
        </div>
        <Button onClick={handleAddNew} className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Tithe
        </Button>
      </div>

      {/* Search Bar */}
      <div className="mb-4 relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by name or receipt number..."
          className="w-full sm:w-80 pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
        />
        {searchTerm && (
          <button
            onClick={() => {
              setSearchTerm("");
              setCurrentPage(1);
            }}
            className="absolute inset-y-0 right-0 sm:right-auto sm:left-72 flex items-center pr-3 sm:pr-0 sm:pl-1 text-gray-400 hover:text-gray-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </button>
        )}
        {searchTerm && (
          <p className="text-xs text-gray-500 mt-1.5 pl-1">
            Found {filteredGroups.length} member{filteredGroups.length !== 1 ? "s" : ""} for &ldquo;{searchTerm}&rdquo;
          </p>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Full Name
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Date Paid
                </th>
                <th className="text-right px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Payment Mode
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Receipt No.
                </th>
                <th className="text-center px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentGroups.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                      <p className="text-sm text-gray-500 font-medium">No tithe records found</p>
                      <p className="text-xs text-gray-400">Try adjusting your search term</p>
                    </div>
                  </td>
                </tr>
              )}
              {currentGroups.map((group) => {
                const isExpanded = expandedMemberId === group.memberId;
                const { latest, entries, total } = group;

                return (
                  <React.Fragment key={group.memberId}>
                    <tr className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleMemberExpand(group.memberId)}
                          className="flex items-center gap-3 group/name cursor-pointer text-left"
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${isExpanded ? "bg-indigo-600" : "bg-indigo-100"}`}>
                            <span className={`text-sm font-semibold ${isExpanded ? "text-white" : "text-indigo-700"}`}>
                              {group.fullName.split(" ").map((n) => n[0]).join("")}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 group-hover/name:text-indigo-700 transition-colors">
                              {group.fullName}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {isExpanded ? "Click to collapse" : `${entries.length} payment${entries.length !== 1 ? "s" : ""} · ${formatCurrency(total)}`}
                            </p>
                          </div>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className={`h-4 w-4 text-gray-400 transition-transform duration-300 shrink-0 ${isExpanded ? "rotate-180" : ""}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          {formatDate(latest.datePaid)}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <span className="text-sm font-semibold text-gray-900">
                          {formatCurrency(total)}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentBadgeColor[latest.paymentMode] || "bg-gray-100 text-gray-700"}`}>
                          {latest.paymentMode}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600 font-mono">
                          {latest.receiptNumber}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="icon"
                            color="indigo"
                            onClick={() => setViewingTithe(latest)}
                            title="View latest tithe"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Button>

                          <Button
                            variant="icon"
                            color="blue"
                            onClick={() => handleEdit(latest)}
                            title="Edit latest tithe"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </Button>

                          <Button
                            variant="icon"
                            color="red"
                            onClick={() => handleDelete(latest.id)}
                            title="Delete latest tithe"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                          </Button>
                        </div>
                      </td>
                    </tr>

                    {/* Accordion: member tithe history */}
                    {isExpanded && (
                      <tr>
                        <td colSpan={6} className="p-0">
                          <div className="bg-indigo-50/60 border-t border-indigo-100">
                            <div className="px-6 py-2.5 bg-indigo-100/50 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="12" y1="1" x2="12" y2="23" />
                                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                                </svg>
                                <span className="text-sm font-semibold text-indigo-800">
                                  Tithe History — {group.fullName}
                                </span>
                                <span className="text-xs bg-indigo-200 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                                  {entries.length}
                                </span>
                              </div>
                              <span className="text-sm font-bold text-indigo-700">
                                Total: {formatCurrency(total)}
                              </span>
                            </div>

                            <div className="divide-y divide-indigo-100/80">
                              {entries.map((entry, idx) => (
                                <div
                                  key={entry.id}
                                  className="flex items-center gap-4 px-6 py-3 hover:bg-indigo-100/40 transition-colors"
                                >
                                  <span className="text-xs text-indigo-400 font-medium w-5 text-right">
                                    {idx + 1}.
                                  </span>

                                  <div className="flex items-center gap-1.5 w-28 shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                      <line x1="16" y1="2" x2="16" y2="6" />
                                      <line x1="8" y1="2" x2="8" y2="6" />
                                      <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                    <span className="text-sm text-gray-700">
                                      {formatDate(entry.datePaid)}
                                    </span>
                                  </div>

                                  <span className="text-sm font-semibold text-gray-900 w-24 text-right">
                                    {formatCurrency(entry.amount)}
                                  </span>

                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentBadgeColor[entry.paymentMode] || "bg-gray-100 text-gray-700"}`}>
                                    {entry.paymentMode}
                                  </span>

                                  <span className="text-xs text-gray-500 font-mono ml-auto">
                                    {entry.receiptNumber}
                                  </span>

                                  <div className="flex items-center gap-0.5 ml-2">
                                    <Button
                                      variant="icon"
                                      color="indigo"
                                      onClick={() => setViewingTithe(entry)}
                                      title="View"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                        <circle cx="12" cy="12" r="3" />
                                      </svg>
                                    </Button>
                                    <Button
                                      variant="icon"
                                      color="blue"
                                      onClick={() => handleEdit(entry)}
                                      title="Edit"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                      </svg>
                                    </Button>
                                    <Button
                                      variant="icon"
                                      color="red"
                                      onClick={() => handleDelete(entry.id)}
                                      title="Delete"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                      </svg>
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="border-t border-gray-200 px-4 py-3 bg-gray-50/50">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      <TitheModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        tithe={editingTithe}
        members={members}
      />

      <TitheViewModal
        isOpen={!!viewingTithe}
        onClose={() => setViewingTithe(null)}
        tithe={viewingTithe}
      />

      <SuccessModal
        isOpen={!!successMessage}
        onClose={closeSuccessModal}
        title="Success!"
        message={successMessage || ""}
      />
    </div>
  );
}
