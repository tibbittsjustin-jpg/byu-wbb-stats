"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { DashboardPayload, DataMode } from "@/lib/types";

interface DashboardContextValue {
  data: DashboardPayload | null;
  loading: boolean;
  error: string | null;
  scope: string;
  mode: DataMode;
  setScope: (scope: string) => void;
  setMode: (mode: DataMode) => Promise<void>;
  reload: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const scope = params.get("scope") ?? "season";
  const modeParam = params.get("mode");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ scope });
      if (modeParam === "sample" || modeParam === "real") qs.set("mode", modeParam);
      const res = await fetch(`/api/dashboard?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load dashboard");
      const json = (await res.json()) as DashboardPayload;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [scope, modeParam]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const setScope = useCallback(
    (next: string) => {
      const qs = new URLSearchParams(params.toString());
      qs.set("scope", next);
      router.push(`${pathname}?${qs.toString()}`);
    },
    [params, pathname, router],
  );

  const setMode = useCallback(
    async (mode: DataMode) => {
      const res = await fetch("/api/mode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not switch data mode");
      const qs = new URLSearchParams(params.toString());
      qs.set("mode", mode);
      router.push(`${pathname}?${qs.toString()}`);
    },
    [params, pathname, router],
  );

  const value = useMemo(
    () => ({
      data,
      loading,
      error,
      scope,
      mode: (data?.mode ?? (modeParam === "sample" ? "sample" : "real")) as DataMode,
      setScope,
      setMode,
      reload,
    }),
    [data, loading, error, scope, modeParam, setScope, setMode, reload],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
}
