"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { finishUpload, startUpload } from "@/app/actions";
import { useJustUploaded } from "./JustUploaded";

export function UploadForm() {
  const [progress, setProgress] = useState("");
  const [failed, setFailed] = useState<string[]>([]);
  const { set: setJustUploaded } = useJustUploaded();
  const router = useRouter();

  // onSubmit, not <form action>: a form action runs inside a React transition,
  // which holds every state update (the loader included) until the upload ends.
  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const files = new FormData(formEl).getAll("files").filter((f): f is File => f instanceof File && f.type === "application/pdf");
    const done: string[] = [];
    const bad: string[] = [];
    if (files.length === 0) return;
    setFailed([]);
    setJustUploaded([]);
    setProgress(`Uploading 1 of ${files.length}…`);
    try {
      for (const [i, file] of files.entries()) {
        setProgress(`Uploading ${i + 1} of ${files.length}…`);
        const { orderNo, signedUrl } = await startUpload(file.name);
        const res = await fetch(signedUrl, { method: "PUT", headers: { "content-type": "application/pdf", "x-upsert": "true" }, body: file }).catch(() => null);
        await finishUpload(orderNo, !!res?.ok);
        if (res?.ok) done.push(orderNo);
        else bad.push(file.name);
      }
    } finally {
      setProgress("");
      setFailed(bad);
      setJustUploaded(done);
      formEl.reset();
      router.refresh();
    }
  }

  const busy = progress !== "";
  return (
    <>
      <form onSubmit={upload} className="toolbar">
        <span className="hint">Simulates the lab&apos;s SFTP drop — each PDF becomes one pre-accessioned order.</span>
        <input type="file" name="files" accept="application/pdf" multiple required disabled={busy} />
        <button className="btn purple" disabled={busy}>
          {busy && <span className="spinner small" aria-hidden />}
          {busy ? "Uploading…" : "Upload to SFTP"}
        </button>
        <button type="button" className="btn red">Bulk Delete Orders</button>
        <button type="button" className="btn green">Bulk Print Label</button>
        {failed.length > 0 && <span className="error">Failed: {failed.join(", ")}</span>}
      </form>
      {busy && (
        <div className="overlay" role="status" aria-live="polite">
          <div className="overlay-box">
            <span className="spinner" aria-hidden />
            <span>{progress}</span>
          </div>
        </div>
      )}
    </>
  );
}
