"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDashboard } from "@/components/DashboardProvider";
import { InfoButton } from "@/components/InfoPopover";
import { Section } from "@/components/ui";

export default function ImportPage() {
  const { data, reload, setMode } = useDashboard();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [text, setText] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [imported, setImported] = useState<Array<{ id: string; opponent: string; charted: boolean }>>([]);

  useEffect(() => {
    void fetch("/api/games?mode=real")
      .then((r) => r.json())
      .then((json) => setImported(json.games ?? []));
  }, [data?.realGameCount]);

  async function importPayload(raw: string) {
    setMessage(null);
    if (!raw.trim()) {
      setMessage("Paste or drop a game JSON file before importing.");
      return;
    }
    try {
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error("That paste is not valid JSON. Download the template and try again.");
      }
      const res = await fetch("/api/games/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const json = await res.json();
      if (!res.ok) throw new Error((json.errors ?? [json.error]).join(" "));
      setMessage(`Imported ${json.imported.length} game file(s). Platform switched to Real Charted Data.`);
      const qs = new URLSearchParams(params.toString());
      qs.set("mode", "real");
      router.push(`${pathname}?${qs.toString()}`);
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Import failed");
    }
  }

  async function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const raw = await file.text();
    setText(raw);
    await importPayload(raw);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-navy inline-flex items-center gap-2">
          Data Import & Persistence
          <InfoButton statId="import-page" />
        </h1>
        <p className="text-slate-600 mt-1">The 13 video-charted games are built in. Import a later game, or replace one built-in game only by importing that same game id.</p>
      </div>

      <Section title="Download schema / template" infoId="import-schema">
        <div className="flex flex-wrap gap-2">
          <a className="rounded-lg bg-navy text-white px-4 py-2 text-sm" href="/api/schema" target="_blank" rel="noreferrer">
            Open JSON schema
          </a>
          <a
            className="rounded-lg border border-[#d7e0ea] px-4 py-2 text-sm"
            href="/api/schema"
            download="byu-wbb-chart-schema.json"
            onClick={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/schema");
              const json = await res.json();
              const blob = new Blob([JSON.stringify(json.template, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "wbball-game-template.json";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download game template
          </a>
        </div>
      </Section>

      <Section title="Import charted game JSON" infoId="import-json">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => void onDrop(e)}
          className="rounded-xl border-2 border-dashed border-[#9db4cc] bg-[#f7fafc] p-8 text-center text-slate-600"
        >
          Drag and drop a WBball JSON file here
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Or paste game JSON"
          className="mt-3 w-full min-h-[180px] rounded-xl border border-[#d7e0ea] p-3 font-mono text-xs"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded-lg bg-royal text-white px-4 py-2 text-sm" onClick={() => void importPayload(text)}>
            Import JSON
          </button>
          <button className="rounded-lg border border-[#d7e0ea] px-4 py-2 text-sm" onClick={() => void setMode("sample")}>
            Use Sample Preview Data
          </button>
          <button
            className="rounded-lg border border-[#d7e0ea] px-4 py-2 text-sm"
            onClick={() => void setMode("real").catch((err) => setMessage(err.message))}
          >
            Use Real Charted Data
          </button>
        </div>
        {message && <div className="mt-3 text-sm text-navy">{message}</div>}
      </Section>

      <Section title="Imported games" infoId="imported-games">
        <div className="space-y-2">
          {imported.filter((g) => g.charted).length === 0 && <div className="text-sm text-slate-500">Built-in games are loaded. No additional imports yet.</div>}
          {imported
            .filter((g) => g.charted)
            .map((game) => (
              <div key={game.id} className="flex items-center justify-between rounded-lg border border-[#e6eef6] px-3 py-2">
                <div>
                  {game.id} · {game.opponent}
                </div>
                <button
                  className="text-sm text-rose-700"
                  onClick={async () => {
                    const res = await fetch(`/api/games/${game.id}`, { method: "DELETE" });
                    const json = await res.json();
                    if (!res.ok) {
                      setMessage(json.error ?? "Could not delete that game.");
                      return;
                    }
                    await reload();
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
        </div>
      </Section>
    </div>
  );
}
