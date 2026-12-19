"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { placePopover } from "@/lib/popover-position";
import { getStatInfo } from "@/lib/stat-glossary";

type OpenRequest = {
  key: string;
  statId: string;
  anchor: DOMRect;
  pinned: boolean;
};

let openRequest: OpenRequest | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setOpenRequest(next: OpenRequest | null) {
  openRequest = next;
  emit();
}

export function closeInfoPopover() {
  if (openRequest) setOpenRequest(null);
}

export function InfoPopoverHost() {
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onChange = () => setRequest(openRequest);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  useEffect(() => {
    if (!request) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeInfoPopover();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest("[data-info-button]")) return;
      closeInfoPopover();
    };
    const onReposition = () => {
      if (!openRequest) return;
      const button = document.querySelector(`[data-info-key="${openRequest.key}"]`);
      if (button instanceof HTMLElement) {
        setOpenRequest({ ...openRequest, anchor: button.getBoundingClientRect() });
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [request]);

  useLayoutEffect(() => {
    if (!request || !popoverRef.current) return;
    const box = popoverRef.current.getBoundingClientRect();
    setCoords(
      placePopover({
        anchor: request.anchor,
        popover: { width: box.width, height: box.height },
        viewport: { width: window.innerWidth, height: window.innerHeight },
      }),
    );
  }, [request]);

  if (!mounted || !request) return null;
  const entry = getStatInfo(request.statId);
  if (!entry) return null;

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`${entry.label} explanation`}
      className="fixed z-[80] w-[min(22rem,calc(100vw-16px))] rounded-2xl border border-[#d7e0ea] bg-white p-4 shadow-xl"
      style={{ top: coords.top, left: coords.left }}
      onPointerEnter={() => {
        if (request && !request.pinned) setOpenRequest({ ...request, pinned: true });
      }}
    >
      <div className="text-sm font-semibold text-navy">{entry.label}</div>
      <div className="mt-2 text-[11px] uppercase tracking-[0.14em] text-slate-500">What it is</div>
      <p className="mt-1 text-sm leading-5 text-slate-700">{entry.what}</p>
      {entry.formula ? <p className="mt-2 rounded-lg bg-[#f4f7fb] px-2 py-1.5 font-mono text-xs text-navy">{entry.formula}</p> : null}
      <div className="mt-3 text-[11px] uppercase tracking-[0.14em] text-slate-500">Why it&apos;s important</div>
      <p className="mt-1 text-sm leading-5 text-slate-700">{entry.why}</p>
    </div>,
    document.body,
  );
}

export function InfoButton({
  statId,
  className = "",
}: {
  statId: string;
  className?: string;
}) {
  const entry = getStatInfo(statId);
  const reactId = useId();
  const key = `${statId}-${reactId}`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onChange = () => setOpen(openRequest?.key === key);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
      if (openRequest?.key === key) closeInfoPopover();
    };
  }, [key]);

  if (!entry) return null;

  const openFrom = (pinned: boolean) => {
    const anchor = buttonRef.current?.getBoundingClientRect();
    if (!anchor) return;
    setOpenRequest({ key, statId, anchor, pinned });
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      data-info-button="true"
      data-info-key={key}
      aria-label={`About ${entry.label}`}
      aria-expanded={open}
      className={`info-btn ${className}`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (openRequest?.key === key && openRequest.pinned) closeInfoPopover();
        else openFrom(true);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        if (closeTimer.current) window.clearTimeout(closeTimer.current);
        openFrom(false);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        closeTimer.current = window.setTimeout(() => {
          if (openRequest?.key === key && !openRequest.pinned) closeInfoPopover();
        }, 120);
      }}
    >
      i
    </button>
  );
}

export function InfoLabel({
  statId,
  children,
  className = "",
}: {
  statId: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span>{children}</span>
      <InfoButton statId={statId} />
    </span>
  );
}
