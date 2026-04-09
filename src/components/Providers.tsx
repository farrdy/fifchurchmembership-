"use client";

import { MembersProvider } from "@/context/MembersContext";
import { AuthProvider } from "@/context/AuthContext";
import { ReactNode } from "react";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <MembersProvider>{children}</MembersProvider>
    </AuthProvider>
  );
}
