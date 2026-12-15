"use client";

import { useEffect, useRef } from "react";

/** A proper confirm dialog (the browser's confirm() looks out of place in a portal). */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  tone = "red",
  onConfirm,
  onCancel,
}: {
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  tone?: "red" | "green";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="confirm-title">{title}</h2>
        <div className="dialog-body">{message}</div>
        <div className="dialog-actions">
          <button ref={cancelRef} type="button" className="btn default" onClick={onCancel}>Cancel</button>
          <button type="button" className={`btn ${tone}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
