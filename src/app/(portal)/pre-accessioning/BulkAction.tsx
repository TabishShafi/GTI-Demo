"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BusyOverlay } from "@/app/BusyOverlay";
import { ConfirmDialog } from "@/app/ConfirmDialog";
import { useSelection } from "./JustUploaded";

/** "Bulk Delete Orders" / "Bulk Restore Orders": acts on the ticked rows. */
export function BulkAction({ verb, tone, action }: { verb: "Delete" | "Restore"; tone: "red" | "green"; action: (orderNos: string[]) => Promise<number> }) {
  const { selected, setSelected } = useSelection();
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const n = selected.length;
  const noun = (k: number) => `${k} order${k === 1 ? "" : "s"}`;
  const ing = verb === "Delete" ? "Deleting" : "Restoring";

  return (
    <>
      <button type="button" className={`btn ${tone}`} disabled={n === 0 || pending} onClick={() => setAsking(true)} title={n === 0 ? "Tick the orders first" : undefined}>
        {pending && <span className="spinner small" aria-hidden />}
        Bulk {verb} Orders{n > 0 ? ` (${n})` : ""}
      </button>
      {result && <span className="ok">{result}</span>}
      {asking && (
        <ConfirmDialog
          title={`${verb} ${noun(n)}?`}
          message={
            <>
              <p>{verb === "Delete" ? "These orders move to Deleted Requisition, where they can be restored." : "These orders go back to Accessioning Requisition."}</p>
              <p className="dialog-list">{selected.slice(0, 12).join(", ")}{n > 12 ? ` and ${n - 12} more` : ""}</p>
            </>
          }
          confirmLabel={`${verb} ${noun(n)}`}
          tone={tone}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            setResult("");
            startTransition(async () => {
              const done = await action(selected);
              setSelected([]);
              setResult(`${verb === "Delete" ? "Deleted" : "Restored"} ${noun(done)}.`);
              router.refresh();
            });
          }}
        />
      )}
      {pending && <BusyOverlay message={`${ing} ${noun(n)}…`} />}
    </>
  );
}
