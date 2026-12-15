import Link from "next/link";
import { AutoRefresh } from "@/app/AutoRefresh";
import { PdfIcon } from "@/app/PdfIcon";
import { db, fmtDate, type Requisition } from "@/lib/db";
import { deleteOrder, restoreOrder, restoreOrders } from "@/app/actions";
import { UploadForm } from "./UploadForm";
import { JustUploadedProvider, RowCheck, SelectAll, UploadRow } from "./JustUploaded";
import { BulkAction } from "./BulkAction";
import { ConfirmButton } from "@/app/ConfirmButton";
import { StatusBadge } from "@/app/StatusBadge";

export const dynamic = "force-dynamic";

export default async function PreAccessioning({ searchParams }: PageProps<"/pre-accessioning">) {
  const deletedTab = (await searchParams).tab === "deleted";
  const { data, error } = await db()
    .from("requisitions")
    .select("*")
    .eq("status", deletedTab ? "Deleted" : "Missing info")
    .is("accessioned_at", null)
    .order("id", { ascending: false })
    .limit(500);
  const rows = (data ?? []) as Requisition[];

  return (
    <>
      <AutoRefresh />
      <div className="page-title">View Accessioning Requisition</div>
      <div className="tabs">
        <Link href="/pre-accessioning" className={deletedTab ? "" : "on"}>Accessioning Requisition</Link>
        <Link href="/pre-accessioning?tab=deleted" className={deletedTab ? "on" : ""}>Deleted Requisition</Link>
      </div>
      <div className="portlet">
        <div className="portlet-title">● {deletedTab ? "Deleted Requisition Table" : "Accessioning Requisition Table"}</div>
        <JustUploadedProvider>
        <div className="portlet-body">
          {deletedTab ? (
            <div className="toolbar">
              <span className="hint">Deleted orders are not sent to TrueMed Capture. Restore one to send it again.</span>
              <BulkAction verb="Restore" tone="green" action={restoreOrders} />
            </div>
          ) : (
            <UploadForm />
          )}
          {error && <p className="error">{error.message}</p>}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><SelectAll orderNos={rows.map((r) => r.order_no)} /></th>
                  <th>Order #</th><th>Status</th><th>Action</th><th>Print Label</th><th>Accession #</th><th>Requisition File</th>
                  <th>First Name</th><th>Last Name</th><th>Patient DOB</th><th>Requisition Type</th><th>Physician Name</th>
                  <th>Facility Name</th><th>Date of Collection</th><th>Time of Collection</th><th>Added By</th><th>{deletedTab ? "Restore" : "Delete"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <UploadRow key={r.id} orderNo={r.order_no}>
                    <td><RowCheck orderNo={r.order_no} /></td>
                    <td>{r.order_no}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{!deletedTab && <Link href={`/pre-accessioning/${r.order_no}`} className="btn blue">Continue</Link>}</td>
                    <td><button type="button" className="btn red">Print Label</button></td>
                    <td>{r.accession ?? "—"}</td>
                    <td>{r.pdf_path && <a href={`/api/requisitions/${r.order_no}/pdf`} target="_blank" title={r.file_name ?? ""}><PdfIcon color="#2e9e44" /></a>}</td>
                    <td>{r.first_name}</td>
                    <td>{r.last_name}</td>
                    <td>{fmtDate(r.dob)}</td>
                    <td>{r.requisition_type}</td>
                    <td>{r.physician_name}</td>
                    <td>{r.facility ?? "UNKNOWN"}</td>
                    <td>{fmtDate(r.added_at)}</td>
                    <td>{new Date(r.added_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" })}</td>
                    <td>{r.added_by}</td>
                    <td>
                      {deletedTab
                        ? <ConfirmButton action={restoreOrder.bind(null, r.order_no)} title={`Restore ${r.order_no}?`} message="It goes back to Accessioning Requisition." busyMessage={`Restoring ${r.order_no}…`} className="btn green">Restore</ConfirmButton>
                        : <ConfirmButton action={deleteOrder.bind(null, r.order_no)} title={`Delete ${r.order_no}?`} message="It moves to Deleted Requisition, where it can be restored." busyMessage={`Deleting ${r.order_no}…`} className="btn red">Delete</ConfirmButton>}
                    </td>
                  </UploadRow>
                ))}
              </tbody>
            </table>
          </div>
          <div className="footer-note">Showing {rows.length ? 1 : 0} to {rows.length} of {rows.length} entries</div>
        </div>
        </JustUploadedProvider>
      </div>
    </>
  );
}
