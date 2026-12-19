import { describe, expect, it } from "vitest";
import { placePopover } from "./popover-position";

describe("placePopover", () => {
  it("keeps the popover inside the viewport when the anchor is near the right edge", () => {
    const pos = placePopover({
      anchor: { top: 40, left: 1380, right: 1400, bottom: 60, width: 20, height: 20 },
      popover: { width: 320, height: 180 },
      viewport: { width: 1440, height: 900 },
    });
    expect(pos.left).toBeGreaterThanOrEqual(8);
    expect(pos.left + 320).toBeLessThanOrEqual(1432);
    expect(pos.top).toBeGreaterThanOrEqual(8);
  });

  it("opens to the right of the icon when there is room", () => {
    const pos = placePopover({
      anchor: { top: 120, left: 400, right: 416, bottom: 136, width: 16, height: 16 },
      popover: { width: 320, height: 180 },
      viewport: { width: 1440, height: 900 },
    });
    expect(pos.left).toBe(400);
    expect(pos.top).toBeGreaterThan(136);
  });

  it("flips above the anchor when there is no room below", () => {
    const pos = placePopover({
      anchor: { top: 820, left: 200, right: 220, bottom: 840, width: 20, height: 20 },
      popover: { width: 280, height: 160 },
      viewport: { width: 390, height: 844 },
    });
    expect(pos.top + 160).toBeLessThanOrEqual(836);
    expect(pos.top).toBeLessThan(820);
  });
});
