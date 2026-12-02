"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

interface Props {
  title: ReactNode;
  ariaLabel?: string;
  onClose: () => void;
  busy?: boolean;
  closeOnBackdrop?: boolean;
  className?: string;
  children: ReactNode;
}

export function ModalDialog({ title, ariaLabel, onClose, busy = false, closeOnBackdrop = false, className = "card modal", children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element?.showModal();
    return () => {
      element?.close();
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={className}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : titleId}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
      onMouseDown={(event) => {
        if (!closeOnBackdrop || busy || event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}
