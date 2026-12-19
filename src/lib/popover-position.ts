export type RectLike = {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

export function placePopover({
  anchor,
  popover,
  viewport,
  gap = 8,
  margin = 8,
}: {
  anchor: RectLike;
  popover: { width: number; height: number };
  viewport: { width: number; height: number };
  gap?: number;
  margin?: number;
}): { top: number; left: number } {
  const maxLeft = Math.max(margin, viewport.width - popover.width - margin);
  let left = anchor.left;
  if (left + popover.width > viewport.width - margin) left = anchor.right - popover.width;
  left = Math.min(Math.max(left, margin), maxLeft);

  const below = anchor.bottom + gap;
  const above = anchor.top - popover.height - gap;
  const fitsBelow = below + popover.height <= viewport.height - margin;
  let top = fitsBelow ? below : above;
  if (top < margin) top = margin;
  if (top + popover.height > viewport.height - margin) {
    top = Math.max(margin, viewport.height - popover.height - margin);
  }
  return { top, left };
}
