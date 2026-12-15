"use client";

import { useState, useTransition } from "react";
import { BusyOverlay } from "./BusyOverlay";
import { ConfirmDialog } from "./ConfirmDialog";

/** A row action behind a confirm dialog, with the full-screen loader until it is done. */
export function ConfirmButton({
  action,
  title,
  message,
  busyMessage,
  className,
  children,
}: {
  action: () => Promise<void>;
  title: string;
  message: React.ReactNode;
  busyMessage: string;
  className: string;
  children: React.ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <button type="button" className={className} disabled={pending} onClick={() => setAsking(true)}>
        {pending && <span className="spinner small" aria-hidden />}
        {children}
      </button>
      {asking && (
        <ConfirmDialog
          title={title}
          message={message}
          confirmLabel={typeof children === "string" ? children : "Confirm"}
          tone={className.includes("green") ? "green" : "red"}
          onCancel={() => setAsking(false)}
          onConfirm={() => { setAsking(false); startTransition(() => action()); }}
        />
      )}
      {pending && <BusyOverlay message={busyMessage} />}
    </>
  );
}
