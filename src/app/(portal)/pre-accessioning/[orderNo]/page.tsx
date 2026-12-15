import Link from "next/link";
import { notFound } from "next/navigation";
import { db, type Requisition } from "@/lib/db";
import { saveEntry } from "@/app/actions";
import { EntryForm } from "./EntryForm";

export const dynamic = "force-dynamic";

export default async function DataEntry({ params }: PageProps<"/pre-accessioning/[orderNo]">) {
  const { orderNo } = await params;
  const { data } = await db().from("requisitions").select("*").eq("order_no", orderNo).maybeSingle();
  if (!data) notFound();
  const r = data as Requisition;

  return (
    <>
      <div className="page-title">
        <Link href="/pre-accessioning">Pre Accessioning Requisitions</Link> › {r.order_no} · Accession {r.accession ?? "assigned on save"}
      </div>
      <div className="entry">
        <iframe src={`/api/requisitions/${r.order_no}/pdf`} title="Requisition PDF" />
        <div className="portlet">
          <div className="portlet-title">● Data Entry</div>
          <div className="portlet-body">
            {r.status === "Missing info"
              ? <EntryForm action={saveEntry.bind(null, r.order_no)} />
              : <p>This order is already <b>{r.status}</b>.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
