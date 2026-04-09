"use client";

import { Member } from "@/types/member";
import { CellGroup } from "@/types/cellgroup";
import Button from "./Button";

interface MemberViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: Member | null;
  cellGroups?: CellGroup[];
}

export default function MemberViewModal({
  isOpen,
  onClose,
  member,
  cellGroups = [],
}: MemberViewModalProps) {
  if (!isOpen || !member) return null;

  const memberCellGroup = member.cellGroupId
    ? cellGroups.find((g) => g.id === member.cellGroupId)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header with avatar */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 pt-6 pb-14 relative flex-shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Member Details</h2>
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

        {/* Avatar overlapping header – outside scrollable area */}
        <div className="flex justify-center -mt-12 relative z-10 flex-shrink-0">
          <img
            src={member.photo}
            alt={`${member.name} ${member.surname}`}
            className="w-24 h-24 rounded-full bg-indigo-100 ring-4 ring-white shadow-lg object-cover"
          />
        </div>

        {/* Name – outside scrollable area */}
        <div className="text-center mt-3 px-6 flex-shrink-0">
          <h3 className="text-xl font-bold text-gray-900">
            {member.name} {member.surname}
          </h3>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1">
          {/* Detail Fields */}
          <div className="px-6 pt-5 pb-6 space-y-4">
            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Email Address</p>
                <p className="text-sm text-gray-800 mt-0.5">{member.email}</p>
              </div>
            </div>

            {/* Cellphone */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Cellphone</p>
                <p className="text-sm text-gray-800 mt-0.5">{member.cellphone}</p>
              </div>
            </div>

            {/* Home Address */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Home Address</p>
                <p className="text-sm text-gray-800 mt-0.5">{member.homeAddress}</p>
              </div>
            </div>

            {/* Marital Status */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-pink-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-pink-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Marital Status</p>
                <p className="text-sm text-gray-800 mt-0.5">{member.maritalStatus}</p>
              </div>
            </div>

            {/* Cell Group */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-teal-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Cell Group</p>
                {memberCellGroup ? (
                  <div className="mt-0.5">
                    <p className="text-sm text-gray-800 font-medium">{memberCellGroup.name}</p>
                    <p className="text-xs text-gray-500">{memberCellGroup.location}</p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic mt-0.5">Not assigned</p>
                )}
              </div>
            </div>

            {/* Church Roles */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 text-purple-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Church Roles</p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {member.churchRoles.length > 0 ? (
                    member.churchRoles.map((role) => (
                      <span
                        key={role}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700"
                      >
                        {role}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400 italic">No roles assigned</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end flex-shrink-0">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
