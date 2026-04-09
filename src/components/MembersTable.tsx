"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { Member } from "@/types/member";
import { CellGroup } from "@/types/cellgroup";
import { useMembers } from "@/context/MembersContext";
import { useAuth } from "@/context/AuthContext";
import { getRandomAvatar } from "@/data/members";
import { apiFetch } from "@/lib/apiClient";
import Pagination from "./Pagination";
import MemberModal from "./MemberModal";
import MemberViewModal from "./MemberViewModal";
import SuccessModal from "./SuccessModal";
import Button from "./Button";

const ITEMS_PER_PAGE = 8;

export default function MembersTable() {
  const { members, refreshMembers } = useMembers();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [cellGroups, setCellGroups] = useState<CellGroup[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingMember, setViewingMember] = useState<Member | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void (async () => {
      const res = await apiFetch<CellGroup[]>("/api/cellgroups");
      if (res.ok) setCellGroups(res.data);
      else setListError(res.error);
    })();
  }, [authLoading, isAuthenticated]);

  // Filter members by name or cellphone
  const filteredMembers = useMemo(() => {
    if (!searchTerm.trim()) return members;
    const q = searchTerm.toLowerCase().trim();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.surname.toLowerCase().includes(q) ||
        `${m.name} ${m.surname}`.toLowerCase().includes(q) ||
        m.cellphone.replace(/\s/g, "").includes(q.replace(/\s/g, "")),
    );
  }, [members, searchTerm]);

  const totalPages = Math.ceil(filteredMembers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentMembers = filteredMembers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const handleAddNew = () => {
    setEditingMember(null);
    setIsModalOpen(true);
  };

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this member?")) return;
    const res = await apiFetch(`/api/members/${id}`, { method: "DELETE" });
    if (!res.ok) {
      alert(res.error);
      return;
    }
    await refreshMembers();
    const newTotal = Math.ceil((members.length - 1) / ITEMS_PER_PAGE);
    if (currentPage > newTotal && newTotal > 0) {
      setCurrentPage(newTotal);
    }
  };

  const handleSave = async (data: Omit<Member, "id">) => {
    const photo = data.photo || getRandomAvatar();
    const payload = {
      ...data,
      photo,
      cellGroupId: data.cellGroupId || null,
    };
    if (editingMember) {
      const res = await apiFetch<Member>(`/api/members/${editingMember.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        alert(res.error);
        return;
      }
      setSuccessMessage(
        `${data.name} ${data.surname} has been updated successfully.`,
      );
    } else {
      const res = await apiFetch<Member>("/api/members", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        alert(res.error);
        return;
      }
      setSuccessMessage(
        `${data.name} ${data.surname} has been added successfully.`,
      );
    }
    await refreshMembers();
  };

  const closeSuccessModal = useCallback(() => setSuccessMessage(null), []);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Full Members</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage your church members directory
          </p>
          {listError && (
            <p className="text-xs text-red-600 mt-1">Cell groups: {listError}</p>
          )}
        </div>
        <Button onClick={handleAddNew} className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Member
        </Button>
      </div>

      {/* Search Bar */}
      <div className="mb-4 relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4.5 w-4.5 text-gray-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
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
          placeholder="Search by name or cellphone..."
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
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </button>
        )}
        {searchTerm && (
          <p className="text-xs text-gray-500 mt-1.5 pl-1">
            Found {filteredMembers.length} result
            {filteredMembers.length !== 1 ? "s" : ""} for &ldquo;{searchTerm}
            &rdquo;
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
                  Member
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Cellphone
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Home Address
                </th>
                <th className="text-center px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentMembers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-10 w-10 text-gray-300"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                      <p className="text-sm text-gray-500 font-medium">
                        No members found
                      </p>
                      <p className="text-xs text-gray-400">
                        Try adjusting your search term
                      </p>
                    </div>
                  </td>
                </tr>
              )}
              {currentMembers.map((member) => (
                <tr
                  key={member.id}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  {/* Member with Avatar */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={member.photo}
                        alt={`${member.name} ${member.surname}`}
                        className="w-10 h-10 rounded-full bg-indigo-100 ring-2 ring-white shadow-sm"
                      />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {member.name} {member.surname}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">
                      {member.email}
                    </span>
                  </td>

                  {/* Cellphone */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">
                      {member.cellphone}
                    </span>
                  </td>

                  {/* Address */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 line-clamp-1">
                      {member.homeAddress}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-1">
                      {/* View Button */}
                      <Button
                        variant="icon"
                        color="indigo"
                        onClick={() => setViewingMember(member)}
                        title="View member details"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4.5 w-4.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </Button>

                      {/* Edit Button */}
                      <Button
                        variant="icon"
                        color="blue"
                        onClick={() => handleEdit(member)}
                        title="Edit member"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4.5 w-4.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </Button>

                      {/* Delete Button */}
                      <Button
                        variant="icon"
                        color="red"
                        onClick={() => handleDelete(member.id)}
                        title="Delete member"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4.5 w-4.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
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

      {/* Member Modal */}
      <MemberModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        member={editingMember}
        cellGroups={cellGroups}
      />

      {/* Member View Modal */}
      <MemberViewModal
        isOpen={!!viewingMember}
        onClose={() => setViewingMember(null)}
        member={viewingMember}
        cellGroups={cellGroups}
      />

      {/* Success Alert Modal */}
      <SuccessModal
        isOpen={!!successMessage}
        onClose={closeSuccessModal}
        title="Success!"
        message={successMessage || ""}
      />
    </div>
  );
}
