"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

/** Coordinates for a fixed popup, accounting for the application's font scale. */
export function usePopupPosition(open: boolean, triggerRef: RefObject<HTMLElement>, popupRef: RefObject<HTMLElement>, align: "start" | "end") {
  const [position, setPosition] = useState({ left: 0, top: 0 });
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const popup = popupRef.current?.getBoundingClientRect();
      if (!trigger || !popup) return;
      const offsetWidth = popupRef.current?.offsetWidth ?? 0;
      const zoom = offsetWidth > 0 ? popup.width / offsetWidth : 1;
      const gutter = 8 * zoom;
      const preferredLeft = align === "end" ? trigger.right - popup.width : trigger.left;
      const left = Math.max(gutter, Math.min(preferredLeft, window.innerWidth - popup.width - gutter));
      const below = window.innerHeight - trigger.bottom - gutter;
      const above = trigger.top - gutter;
      const preferredTop = below >= popup.height || below >= above
        ? trigger.bottom + 4 * zoom
        : trigger.top - popup.height - 4 * zoom;
      const top = Math.max(gutter, Math.min(preferredTop, window.innerHeight - popup.height - gutter));
      const next = { left: left / zoom, top: top / zoom };
      setPosition((previous) => previous.left === next.left && previous.top === next.top ? previous : next);
    };
    place();
    const observer = new ResizeObserver(place);
    if (popupRef.current) observer.observe(popupRef.current);
    if (triggerRef.current) observer.observe(triggerRef.current);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, align, triggerRef, popupRef]);

  return position;
}
