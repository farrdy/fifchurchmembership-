"use client";

import { useMemo, useEffect, useState } from "react";
import { useMembers } from "@/context/MembersContext";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/apiClient";
import { Visitor } from "@/types/visitor";
import { NewComer } from "@/types/newcomer";
import { CellGroup } from "@/types/cellgroup";
import { Tithe } from "@/types/tithe";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import type { PieLabelRenderProps } from "recharts";

const PIE_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#ef4444",
  "#14b8a6",
  "#f97316",
];

export default function Dashboard() {
  const { members } = useMembers();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [newcomers, setNewcomers] = useState<NewComer[]>([]);
  const [cellGroups, setCellGroups] = useState<CellGroup[]>([]);
  const [tithes, setTithes] = useState<Tithe[]>([]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void (async () => {
      const [v, n, c, t] = await Promise.all([
        apiFetch<Visitor[]>("/api/visitors"),
        apiFetch<NewComer[]>("/api/newcomers"),
        apiFetch<CellGroup[]>("/api/cellgroups"),
        apiFetch<Tithe[]>("/api/tithes"),
      ]);
      if (v.ok) setVisitors(v.data);
      if (n.ok) setNewcomers(n.data);
      if (c.ok) setCellGroups(c.data);
      if (t.ok) setTithes(t.data);
    })();
  }, [authLoading, isAuthenticated]);

  const stats = useMemo(() => {
    const totalTithes = tithes.reduce((sum, t) => sum + t.amount, 0);
    const uniqueTithers = new Set(tithes.map((t) => t.memberId)).size;

    return {
      members: members.length,
      visitors: visitors.length,
      newcomers: newcomers.length,
      cellGroups: cellGroups.length,
      totalTithes,
      uniqueTithers,
    };
  }, [members, visitors, newcomers, cellGroups, tithes]);

  const tithingByMonth = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of tithes) {
      const d = new Date(t.datePaid + "T00:00:00");
      const key = d.toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
      });
      map[key] = (map[key] || 0) + t.amount;
    }
    const sorted = Object.entries(map).sort(
      (a, b) =>
        new Date("01 " + a[0]).getTime() - new Date("01 " + b[0]).getTime(),
    );
    return sorted.map(([month, amount]) => ({ month, amount }));
  }, [tithes]);

  const roleDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of members) {
      for (const role of m.churchRoles) {
        counts[role] = (counts[role] || 0) + 1;
      }
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [members]);

  const visitorsOverTime = useMemo(() => {
    const map: Record<string, number> = {};
    for (const v of visitors) {
      const d = new Date(v.dateVisited + "T00:00:00");
      const key = d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      });
      map[key] = (map[key] || 0) + 1;
    }
    const sorted = Object.entries(map).sort(
      (a, b) =>
        new Date(a[0] + " 2026").getTime() - new Date(b[0] + " 2026").getTime(),
    );
    return sorted.map(([date, count]) => ({ date, count }));
  }, [visitors]);

  const newcomersOverTime = useMemo(() => {
    const map: Record<string, number> = {};
    for (const n of newcomers) {
      const d = new Date(n.dateJoined + "T00:00:00");
      const key = d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      });
      map[key] = (map[key] || 0) + 1;
    }
    const sorted = Object.entries(map).sort(
      (a, b) =>
        new Date(a[0] + " 2026").getTime() - new Date(b[0] + " 2026").getTime(),
    );
    return sorted.map(([date, count]) => ({ date, count }));
  }, [newcomers]);

  const paymentModeBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const t of tithes) {
      counts[t.paymentMode] = (counts[t.paymentMode] || 0) + t.amount;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tithes]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);

  const statCards = [
    {
      label: "Full Members",
      value: stats.members,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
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
      ),
      color: "bg-indigo-500",
      bgLight: "bg-indigo-50",
      textColor: "text-indigo-600",
    },
    {
      label: "Visitors",
      value: stats.visitors,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
      color: "bg-emerald-500",
      bgLight: "bg-emerald-50",
      textColor: "text-emerald-600",
    },
    {
      label: "New Comers",
      value: stats.newcomers,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="8.5" cy="7" r="4" />
          <line x1="20" y1="8" x2="20" y2="14" />
          <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
      ),
      color: "bg-amber-500",
      bgLight: "bg-amber-50",
      textColor: "text-amber-600",
    },
    {
      label: "Cell Groups",
      value: stats.cellGroups,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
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
      ),
      color: "bg-purple-500",
      bgLight: "bg-purple-50",
      textColor: "text-purple-600",
    },
    {
      label: "Total Tithes",
      value: formatCurrency(stats.totalTithes),
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      color: "bg-blue-500",
      bgLight: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      label: "Tithers",
      value: stats.uniqueTithers,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ),
      color: "bg-pink-500",
      bgLight: "bg-pink-50",
      textColor: "text-pink-600",
    },
  ];

  return (
    <div>
      {/* Visionaries Hero Card */}
      <div className="relative mb-8 rounded-2xl overflow-hidden shadow-lg bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.3),transparent_60%)]" />
        <div className="relative flex flex-col md:flex-row items-center gap-6 px-8 py-8">
          <img
            src="/fif/guti.png"
            alt="Archbishop Professor EH Guti and Eunor Guti"
            className="w-40 h-40 rounded-full object-cover ring-4 ring-white/30 shadow-2xl shrink-0 animate-[float_3s_ease-in-out_infinite] hover:scale-110 transition-transform duration-500"
          />
          <div className="text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-purple-300 mb-2">
              Visionaries
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">
              Archbishop Professor EH Guti <br className="hidden md:block" />
              <span className="text-purple-200">&amp; Eunor Guti</span>
            </h1>
            <p className="text-sm text-indigo-200/80 mt-3 max-w-lg">
              Forward in Faith Ministries International
            </p>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">
          Overview of church membership and finances
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            <div
              className={`w-10 h-10 ${card.bgLight} rounded-lg flex items-center justify-center mb-3`}
            >
              <div className={card.textColor}>{card.icon}</div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 mt-0.5 font-medium">
              {card.label}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Tithing Trend */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Tithing by Month
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={tithingByMonth}
              margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value)), "Total"]}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Church Roles Pie */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Members by Church Role
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={roleDistribution}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {roleDistribution.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visitors Over Time */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Visitors Over Time
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={visitorsOverTime}
              margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.15}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* New Comers Over Time */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            New Comers Over Time
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart
              data={newcomersOverTime}
              margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 4, fill: "#f59e0b" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Mode Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Tithes by Payment Mode
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={paymentModeBreakdown}
                cx="50%"
                cy="50%"
                outerRadius={75}
                dataKey="value"
                label={(props: PieLabelRenderProps) =>
                  `${props.name ?? ""} ${((props.percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {paymentModeBreakdown.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value)), "Amount"]}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
