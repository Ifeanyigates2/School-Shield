"use client";

import { useEffect } from "react";
import { useApp } from "@/lib/store";
import { Toaster } from "./shell";

export function Providers({ children }: { children: React.ReactNode }) {
  const { actions, dbError } = useApp();
  useEffect(() => {
    actions.hydrate();
  }, [actions]);
  return (
    <>
      {dbError ? (
        <div className="bg-danger px-4 py-2 text-center text-sm text-white">
          MongoDB is not connected: {dbError} Set <span className="font-mono">MONGODB_URI</span> in
          .env.local (and on Vercel).
        </div>
      ) : null}
      {children}
      <Toaster />
    </>
  );
}
