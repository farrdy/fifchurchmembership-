"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { CellGroup, CellGroupMember } from "@/types/cellgroup";
import { useMembers } from "@/context/MembersContext";
import { useAuth } from "@/context/AuthContext";
import { CellGroupActivity } from "@/types/cellgroupActivity";
import { getRandomAvatar } from "@/data/members";
import { apiFetch } from "@/lib/apiClient";
import Pagination from "./Pagination";
import CellGroupModal from "./CellGroupModal";
import CellGroupActivityModal from "./CellGroupActivityModal";
import CellGroupActivitiesViewModal from "./CellGroupActivitiesViewModal";
import MapModal from "./MapModal";
import SuccessModal from "./SuccessModal";
import Button from "./Button";

const ITEMS_PER_PAGE = 8;

export default function CellGroupTable() {
  const { members: allMembers } = useMembers();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [groups, setGroups] = useState<CellGroup[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<CellGroup | null>(null);
  const [mapLocation, setMapLocation] = useState<string | null>(null);
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);
  const [loadingGroupId, setLoadingGroupId] = useState<string | null>(null);
  const [activities, setActivities] = useState<CellGroupActivity[]>([]);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [activityGroupId, setActivityGroupId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [viewActivitiesGroupId, setViewActivitiesGroupId] = useState<string | null>(null);

  const refreshGroups = useCallback(async () => {
    const res = await apiFetch<CellGroup[]>("/api/cellgroups");
    if (res.ok) setGroups(res.data);
  }, []);

  const refreshActivities = useCallback(async () => {
    const res = await apiFetch<CellGroupActivity[]>("/api/cellgroup-activities");
    if (res.ok) setActivities(res.data);
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void refreshGroups();
    void refreshActivities();
  }, [authLoading, isAuthenticated, refreshGroups, refreshActivities]);

  // Derive cell group members map live from shared members state
  const cellGroupMembersLive = useMemo(() => {
    const map: Record<string, CellGroupMember[]> = {};
    for (const m of allMembers) {
      if (m.cellGroupId) {
        const gid = m.cellGroupId;
        if (!map[gid]) {
          map[gid] = [];
        }
        map[gid].push({
          id: m.id,
          name: m.name,
          surname: m.surname,
          cellphone: m.cellphone,
          avatar: m.photo,
        });
      }
    }
    return map;
  }, [allMembers]);

  const totalPages = Math.ceil(groups.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentGroups = groups.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleAddNew = () => {
    setEditingGroup(null);
    setIsModalOpen(true);
  };

  const handleEdit = (group: CellGroup) => {
    setEditingGroup(group);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this cell group?")) return;
    const res = await apiFetch(`/api/cellgroups/${id}`, { method: "DELETE" });
    if (!res.ok) {
      alert(res.error);
      return;
    }
    if (expandedGroupId === id) setExpandedGroupId(null);
    await refreshGroups();
    const newTotal = Math.ceil((groups.length - 1) / ITEMS_PER_PAGE);
    if (currentPage > newTotal && newTotal > 0) {
      setCurrentPage(newTotal);
    }
  };

  const handleSave = async (data: Omit<CellGroup, "id" | "leaderAvatar">) => {
    if (editingGroup) {
      const res = await apiFetch<CellGroup>(`/api/cellgroups/${editingGroup.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: data.name,
          location: data.location,
          leaderName: data.leaderName,
          leaderAvatar: editingGroup.leaderAvatar,
        }),
      });
      if (!res.ok) {
        alert(res.error);
        return;
      }
    } else {
      const res = await apiFetch<CellGroup>("/api/cellgroups", {
        method: "POST",
        body: JSON.stringify({
          ...data,
          leaderAvatar: getRandomAvatar(),
        }),
      });
      if (!res.ok) {
        alert(res.error);
        return;
      }
    }
    await refreshGroups();
  };

  const activitiesByGroup = useMemo(() => {
    const map: Record<string, CellGroupActivity[]> = {};
    for (const a of activities) {
      const key = String(a.cellGroupId);
      if (!map[key]) map[key] = [];
      map[key].push(a);
    }
    for (const key of Object.keys(map)) {
      map[key].sort(
        (x, y) => new Date(y.date).getTime() - new Date(x.date).getTime()
      );
    }
    return map;
  }, [activities]);

  const handleOpenActivityModal = (groupId: string) => {
    setActivityGroupId(groupId);
    setActivityModalOpen(true);
  };

  const handleSaveActivity = async (data: Omit<CellGroupActivity, "id">) => {
    const res = await apiFetch<CellGroupActivity>("/api/cellgroup-activities", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      alert(res.error);
      return;
    }
    await refreshActivities();
    setSuccessMessage("Activity recorded successfully!");
    setViewActivitiesGroupId(data.cellGroupId);
  };

  const handleViewActivities = (groupId: string) => {
    setViewActivitiesGroupId(groupId);
  };

  const handleAddNewFromViewModal = () => {
    if (viewActivitiesGroupId) {
      handleOpenActivityModal(viewActivitiesGroupId);
    }
  };

  const toggleExpand = useCallback(
    (groupId: string) => {
      if (expandedGroupId === groupId) {
        setExpandedGroupId(null);
        return;
      }

      setExpandedGroupId(groupId);

      // Simulate a brief loading state for UX
      setLoadingGroupId(groupId);
      setTimeout(() => {
        setLoadingGroupId(null);
      }, 300);
    },
    [expandedGroupId],
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cell Groups</h2>
          <p className="text-sm text-gray-500 mt-1">
            Organize and manage cell group meetings
          </p>
        </div>
        <Button
          color="purple"
          onClick={handleAddNew}
          className="flex items-center gap-2"
        >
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
          New Cell Group
        </Button>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {currentGroups.map((group, index) => {
          const isExpanded = expandedGroupId === group.id;
          const isLoading = loadingGroupId === group.id;
          const members = cellGroupMembersLive[group.id] || [];

          return (
            <div
              key={group.id}
              className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-all duration-200 ${
                isExpanded
                  ? "border-purple-300 ring-1 ring-purple-200"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              {/* Accordion Header */}
              <div className="flex items-center gap-4 px-5 py-4">
                {/* Row Number */}
                <span className="text-sm text-gray-400 font-medium w-6 text-right flex-shrink-0">
                  {startIndex + index + 1}.
                </span>

                {/* Expand/Collapse Toggle */}
                <button
                  onClick={() => toggleExpand(group.id)}
                  className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer group/name"
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                      isExpanded ? "bg-purple-600" : "bg-purple-100"
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${isExpanded ? "text-white" : "text-purple-600"}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="3" width="7" height="7" />
                      <rect x="14" y="3" width="7" height="7" />
                      <rect x="14" y="14" width="7" height="7" />
                      <rect x="3" y="14" width="7" height="7" />
                    </svg>
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-sm font-semibold text-gray-900 group-hover/name:text-purple-700 transition-colors">
                      {group.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Click to {isExpanded ? "collapse" : "view members"}
                    </p>
                  </div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-4 w-4 text-gray-400 transition-transform duration-300 flex-shrink-0 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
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

                {/* Location */}
                <button
                  onClick={() => setMapLocation(group.location)}
                  className="hidden sm:inline-flex items-center gap-1.5 group/loc cursor-pointer hover:underline flex-shrink-0"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 92.3 132.3"
                    className="h-4 w-4 flex-shrink-0"
                  >
                    <path
                      fill="#1a73e8"
                      d="M60.2 2.2C55.8.8 51 0 46.1 0 32 0 19.3 6.4 10.8 16.5l21.8 18.3L60.2 2.2z"
                    />
                    <path
                      fill="#ea4335"
                      d="M10.8 16.5C4.1 24.5 0 34.9 0 46.1c0 8.7 1.7 15.7 4.6 22l28-33.3-21.8-18.3z"
                    />
                    <path
                      fill="#4285f4"
                      d="M46.2 28.5c9.8 0 17.7 7.9 17.7 17.7 0 4.3-1.6 8.3-4.2 11.4 0 0 13.9-16.6 27.5-32.7-5.6-10.8-15.3-19-27-22.7L32.6 34.8c3.3-3.8 8.1-6.3 13.6-6.3"
                    />
                    <path
                      fill="#fbbc04"
                      d="M46.2 63.8c-9.8 0-17.7-7.9-17.7-17.7 0-4.3 1.6-8.3 4.2-11.4L4.6 68.1c5.5 11.9 14.9 22.2 23.8 34.1l31.2-37c-3.3 3.9-8.1 6.4-13.6 6.4-.1.1.1.1.2.2z"
                    />
                    <path
                      fill="#34a853"
                      d="M59.6 57.6s0 .2.2.2C63.5 52 90 19 90 19c-3.5-5.2-8.1-9.6-13.4-13L45.4 39.2c5.1.3 9.4 3.1 12 7.2 0 0-4.2 5-6.4 7.6 2.8 1.3 5.4 3.1 7.5 5.3-.5-.7.5.6 1.1 1.3-.1-1-.1-2-.1-3"
                    />
                    <path
                      fill="#1a73e8"
                      d="M46.2 132.3c0 0 38.3-60.1 38.3-86.2 0-8.7-2.5-16.8-6.8-23.7L28.4 102.2c4.8 7.2 10 15 17.8 30.1z"
                    />
                  </svg>
                  <span className="text-xs text-blue-600 group-hover/loc:text-blue-800 max-w-[140px] truncate">
                    {group.location}
                  </span>
                </button>

                {/* Leader */}
                <div className="hidden md:flex items-center gap-2 flex-shrink-0">
                  <img
                    src={group.leaderAvatar}
                    alt={group.leaderName}
                    className="w-7 h-7 rounded-full bg-purple-100 ring-2 ring-white shadow-sm"
                  />
                  <span className="text-xs font-medium text-gray-600 max-w-[120px] truncate">
                    {group.leaderName}
                  </span>
                </div>

                {/* Activity Stats */}
                {(activitiesByGroup[group.id]?.length ?? 0) > 0 && (
                  <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
                    <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      {activitiesByGroup[group.id].length} {activitiesByGroup[group.id].length === 1 ? "Activity" : "Activities"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                      ${activitiesByGroup[group.id].reduce((sum, a) => sum + a.totalOffering, 0).toFixed(2)}
                    </span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    variant="icon"
                    color="purple"
                    onClick={() => handleViewActivities(group.id)}
                    title="View activities"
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
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                      <line x1="8" y1="14" x2="8" y2="14.01" />
                      <line x1="12" y1="14" x2="12" y2="14.01" />
                      <line x1="16" y1="14" x2="16" y2="14.01" />
                      <line x1="8" y1="18" x2="8" y2="18.01" />
                      <line x1="12" y1="18" x2="12" y2="18.01" />
                      <line x1="16" y1="18" x2="16" y2="18.01" />
                    </svg>
                  </Button>
                  <Button
                    variant="icon"
                    color="blue"
                    onClick={() => handleEdit(group)}
                    title="Edit cell group"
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
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </Button>
                  <Button
                    variant="icon"
                    color="red"
                    onClick={() => handleDelete(group.id)}
                    title="Delete cell group"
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
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </Button>
                </div>
              </div>

              {/* Accordion Body – members derived from shared state */}
              {isExpanded && (
                <div className="border-t border-purple-100 bg-purple-50/40">
                  {/* Detail Header */}
                  <div className="px-5 py-2.5 bg-purple-100/50 flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-purple-600"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <span className="text-sm font-semibold text-purple-800">
                      Members
                    </span>
                    {!isLoading && members.length > 0 && (
                      <span className="text-xs bg-purple-200 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                        {members.length}
                      </span>
                    )}
                  </div>

                  {/* Loading Spinner */}
                  {isLoading && (
                    <div className="flex items-center justify-center gap-3 py-8">
                      <svg
                        className="animate-spin h-5 w-5 text-purple-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      <span className="text-sm text-purple-600 font-medium">
                        Loading members...
                      </span>
                    </div>
                  )}

                  {/* Members List */}
                  {!isLoading && members.length > 0 && (
                    <div className="divide-y divide-purple-100/80">
                      {members.map((member, mIdx) => (
                        <div
                          key={member.id}
                          className="flex items-center gap-4 px-5 py-3 hover:bg-purple-100/40 transition-colors"
                        >
                          <span className="text-xs text-purple-400 font-medium w-5 text-right">
                            {mIdx + 1}.
                          </span>
                          <img
                            src={member.avatar}
                            alt={`${member.name} ${member.surname}`}
                            className="w-8 h-8 rounded-full bg-purple-200 ring-2 ring-white shadow-sm"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800">
                              {member.name} {member.surname}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-500">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3.5 w-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                            <span className="text-xs text-gray-500">
                              {member.cellphone}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* No members */}
                  {!isLoading && members.length === 0 && (
                    <div className="py-6 text-center text-sm text-gray-400">
                      No members found in this cell group.
                    </div>
                  )}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="mt-4 bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => {
            setCurrentPage(page);
            setExpandedGroupId(null);
          }}
        />
      </div>

      {/* Cell Group Modal */}
      <CellGroupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        group={editingGroup}
      />

      {/* Map Modal */}
      <MapModal
        isOpen={!!mapLocation}
        onClose={() => setMapLocation(null)}
        location={mapLocation || ""}
      />

      {/* View Activities Modal */}
      <CellGroupActivitiesViewModal
        isOpen={!!viewActivitiesGroupId}
        onClose={() => setViewActivitiesGroupId(null)}
        onAddNew={handleAddNewFromViewModal}
        cellGroupName={groups.find((g) => g.id === viewActivitiesGroupId)?.name ?? ""}
        activities={viewActivitiesGroupId ? (activitiesByGroup[viewActivitiesGroupId] ?? []) : []}
      />

      {/* Cell Group Activity Form Modal */}
      {activityGroupId && (
        <CellGroupActivityModal
          isOpen={activityModalOpen}
          onClose={() => setActivityModalOpen(false)}
          onSave={handleSaveActivity}
          cellGroupId={activityGroupId}
          cellGroupName={groups.find((g) => g.id === activityGroupId)?.name ?? ""}
        />
      )}

      {/* Success Modal */}
      <SuccessModal
        isOpen={!!successMessage}
        onClose={() => setSuccessMessage(null)}
        message={successMessage || ""}
      />
    </div>
  );
}
