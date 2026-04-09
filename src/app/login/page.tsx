"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiPath } from "@/lib/apiClient";
import Button from "@/components/Button";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [healthStatus, setHealthStatus] = useState<string | null>(null);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      router.push("/");
      router.refresh();
    } else {
      setError(result.error || "Login failed");
    }
  };

  const checkHealth = async () => {
    setHealthStatus(null);
    try {
      const res = await fetch(apiPath("/api/auth/health"));
      const data = await res.json();
      if (data.ok) {
        setHealthStatus(`✓ App running in static mode. ${data.message || ""}`);
      } else {
        setHealthStatus(`✗ ${data.error || "Error"}`);
      }
    } catch {
      setHealthStatus("✗ Could not reach server. Is the app running?");
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Full-viewport background */}
      <div
        className="fixed inset-0 z-0 bg-gradient-to-br from-indigo-950 via-indigo-800 to-purple-900"
        aria-hidden
      />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          {/* Glass panel */}
          <div
            className="rounded-2xl border border-white/25 bg-white/15 shadow-2xl backdrop-blur-xl backdrop-saturate-150 overflow-hidden ring-1 ring-white/10"
          >
            <div className="border-b border-white/20 bg-gradient-to-r from-indigo-600/80 to-indigo-800/80 px-8 py-6 text-center backdrop-blur-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fif/system-logo.png"
                alt="FIFMI"
                width={160}
                height={64}
                className="h-16 w-auto mx-auto mb-3 object-contain drop-shadow-md"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
              />
              <h1 className="text-xl font-bold text-white drop-shadow-sm">
                Forward in Faith Ministries
              </h1>
              <p className="text-indigo-100/90 text-sm mt-1">Sign in to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div>
                <label className="block text-sm font-medium text-white/90 mb-1 drop-shadow-sm">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg text-sm text-gray-900 placeholder:text-gray-500 bg-white/75 border border-white/40 shadow-inner backdrop-blur-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition-all"
                  placeholder="admin@church.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/90 mb-1 drop-shadow-sm">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg text-sm text-gray-900 placeholder:text-gray-500 bg-white/75 border border-white/40 shadow-inner backdrop-blur-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/20 border border-red-300/40 rounded-lg text-sm text-red-100 backdrop-blur-sm">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                color="indigo"
                size="lg"
                className="w-full shadow-lg"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="px-8 pb-6 space-y-3 border-t border-white/15 pt-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={checkHealth}
                  className="flex-1 text-xs font-medium text-white/95 py-2 px-3 bg-white/15 hover:bg-white/25 border border-white/20 rounded-lg transition-colors backdrop-blur-sm"
                >
                  Check setup
                </button>
              <span className="flex-1 text-xs font-medium text-emerald-100 py-2 px-3 bg-emerald-500/15 border border-emerald-300/20 rounded-lg text-center backdrop-blur-sm opacity-60 cursor-default select-none">
                Static mode – no seed needed
              </span>
              </div>
              {healthStatus && (
                <p className="text-xs text-white/90 bg-black/20 p-2 rounded-lg border border-white/10 backdrop-blur-sm">
                  {healthStatus}
                </p>
              )}
              <p className="text-xs text-white/70 text-center">
                Default:{" "}
                <code className="bg-white/15 px-1.5 py-0.5 rounded text-white/90 border border-white/10">
                  admin@church.com
                </code>{" "}
                /{" "}
                <code className="bg-white/15 px-1.5 py-0.5 rounded text-white/90 border border-white/10">
                  admin123
                </code>
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-white/60 mt-4 drop-shadow-sm">
            © 2026 FIFMI
          </p>
        </div>
      </div>
    </div>
  );
}
