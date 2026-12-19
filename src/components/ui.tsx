"use client";

import { useMemo, useState } from "react";
import { InfoButton, InfoLabel } from "./InfoPopover";

export function Kpi({
  label,
  value,
  hint,
  infoId,
}: {
  label: string;
  value: string;
  hint?: string;
  infoId?: string;
}) {
  return (
    <div className="card relative p-4 pr-8">
      {infoId ? <InfoButton statId={infoId} className="absolute top-2 right-2" /> : null}
      <div className="text-xs uppercase tracking-[0.14em] text-slate-500">{label}</div>
      <div className="text-2xl font-semibold text-navy tabular mt-1 whitespace-nowrap">{value}</div>
      {hint ? <div className="text-xs text-slate-500 mt-1">{hint}</div> : null}
    </div>
  );
}

export function Section({
  title,
  children,
  action,
  infoId,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  infoId?: string;
}) {
  return (
    <section className="card relative p-4 md:p-5">
      {infoId ? <InfoButton statId={infoId} className="absolute top-3 right-3" /> : null}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3 pr-6">
        <h2 className="text-lg font-semibold text-navy">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <div className="card p-8 text-center text-slate-600">{message}</div>;
}

export function Tabs({
  tabs,
  value,
  onChange,
}: {
  tabs: Array<{ id: string; label: string }>;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap ${value === tab.id ? "bg-navy text-white" : "bg-white border border-[#d7e0ea]"}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function SortTable({
  columns,
  rows,
  onRowClick,
  defaultKey,
  defaultDir = "desc",
  preserveOrder = false,
}: {
  columns: Array<{
    key: string;
    label: string;
    left?: boolean;
    infoId?: string;
    render?: (row: Record<string, unknown>) => React.ReactNode;
  }>;
  rows: Array<Record<string, unknown>>;
  onRowClick?: (row: Record<string, unknown>) => void;
  defaultKey?: string;
  defaultDir?: "asc" | "desc";
  preserveOrder?: boolean;
}) {
  const [sortKey, setSortKey] = useState(preserveOrder ? "" : (defaultKey ?? columns[0]?.key ?? ""));
  const [dir, setDir] = useState<"asc" | "desc">(defaultDir);
  const sorted = useMemo(() => {
    const copy = [...rows];
    if (!sortKey) return copy;
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") return dir === "asc" ? av - bv : bv - av;
      return dir === "asc" ? String(av ?? "").localeCompare(String(bv ?? "")) : String(bv ?? "").localeCompare(String(av ?? ""));
    });
    return copy;
  }, [rows, sortKey, dir]);

  return (
    <div className="table-wrap">
      <table className="data tabular">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.left ? "left" : ""}
                onClick={() => {
                  if (sortKey === col.key) setDir(dir === "asc" ? "desc" : "asc");
                  else {
                    setSortKey(col.key);
                    setDir(col.left ? "asc" : "desc");
                  }
                }}
              >
                <span className={`inline-flex items-center gap-1 ${col.left ? "" : "justify-end w-full"}`}>
                  {col.label}
                  {col.infoId ? <InfoButton statId={col.infoId} /> : null}
                  {sortKey === col.key ? (dir === "asc" ? " ↑" : " ↓") : ""}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr key={String(row.id ?? i)} className={onRowClick ? "cursor-pointer" : ""} onClick={() => onRowClick?.(row)}>
              {columns.map((col) => (
                <td key={col.key} className={col.left ? "left" : ""}>
                  {col.render ? col.render(row) : row[col.key] === null || row[col.key] === undefined ? "N/A (Not charted)" : String(row[col.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatGrid({ items }: { items: Array<{ label: string; value: string; infoId?: string }> }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
      {items.map((item) => (
        <div key={item.label} className="relative rounded-xl bg-[#f7fafc] border border-[#e6eef6] p-3 pr-7">
          {item.infoId ? <InfoButton statId={item.infoId} className="absolute top-2 right-2" /> : null}
          <div className="text-[11px] uppercase tracking-[0.12em] text-slate-500">{item.label}</div>
          <div className="tabular font-semibold text-navy mt-1">{item.value}</div>
        </div>
      ))}
    </div>
  );
}

export { InfoLabel };
