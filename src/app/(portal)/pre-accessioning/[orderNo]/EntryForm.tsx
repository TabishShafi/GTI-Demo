"use client";

import { useActionState } from "react";
import { ENTRY_FIELDS } from "@/lib/fields";

export function EntryForm({ action }: { action: (prev: string | null, form: FormData) => Promise<string | null> }) {
  const [error, submit, pending] = useActionState(action, null);
  return (
    <form action={submit} className="entry-form">
      {ENTRY_FIELDS.map((f) => (
        <label key={f.key} className={"type" in f && f.type === "textarea" ? "wide" : ""}>
          <span>{f.label}{"required" in f && f.required ? " *" : ""}</span>
          {"type" in f && f.type === "textarea"
            ? <textarea name={f.key} rows={3} />
            : <input name={f.key} type={"type" in f ? f.type : "text"} defaultValue={f.key === "requisition_type" ? "Core" : undefined} />}
        </label>
      ))}
      {error && <p className="error wide">{error}</p>}
      <button className="btn blue wide" disabled={pending}>{pending ? "Saving…" : "Submit"}</button>
    </form>
  );
}
