"use client";

import { createContext, useContext, type ReactNode } from "react";

const AdminCsrfContext = createContext<string>("");

export function AdminCsrfProvider({
  token,
  children,
}: {
  token: string;
  children: ReactNode;
}) {
  return (
    <AdminCsrfContext.Provider value={token}>
      {children}
    </AdminCsrfContext.Provider>
  );
}

export function useCsrfToken(): string {
  return useContext(AdminCsrfContext);
}
