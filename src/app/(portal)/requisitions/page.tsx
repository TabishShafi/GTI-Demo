import Link from "next/link";
import { AutoRefresh } from "@/app/AutoRefresh";
import { PdfIcon } from "@/app/PdfIcon";
import { AFTER_ENTRY, db, fmtDate, fmtDateTime, type Requisition } from "@/lib/db";
import { checkIn } from "@/app/actions";
import { StatusBadge } from "@/app/StatusBadge";

export const dynamic = "force-dynamic";

// Tab → statuses it lists (null = everything). Tabs with no demo statuses simply show nothing.
const TABS: [string, string[] | null][] = [
  ["Requisition", [AFTER_ENTRY, "Processing"]],
  ["Transferred", ["Transferred"]],
  ["On Hold", ["On Hold"]],
  ["On Billing Hold", ["On Billing Hold"]],
  ["Pending Specimens", [AFTER_ENTRY]],
  ["Completed", ["Completed"]],
  ["Rejected", ["Rejected"]],
  ["All Requisitions", null],
  ["Cancelled", ["Cancelled"]],
  ["Deleted", ["Deleted"]],
  ["Refusal", ["Refusal"]],
];

function tat(r: Requisition) {
  if (!r.accessioned_at) return "";
  return `${((new Date(r.accessioned_at).getTime() - new Date(r.added_at).getTime()) / 3_600_000).toFixed(2)} Hours`;
}

export default async function AllRequisitions({ searchParams }: PageProps<"/requisitions">) {
  const tabName = String((await searchParams).tab ?? "All Requisitions");
  const statuses = (TABS.find(([name]) => name === tabName) ?? TABS[7])[1];
  let query = db().from("requisitions").select("*").order("id", { ascending: false }).limit(500);
  if (statuses) query = query.in("status", statuses);
  const { data, error } = await query;
  const rows = (data ?? []) as Requisition[];

  return (
    <>
      <AutoRefresh />
      <div className="page-title">View Requisition Forms</div>
      <div className="tabs">
        {TABS.map(([name]) => (
          <Link key={name} href={`/requisitions?tab=${encodeURIComponent(name)}`} className={name === tabName ? "on" : ""}>{name}</Link>
        ))}
      </div>
      <div className="portlet">
        <div className="portlet-title">● {tabName} Table</div>
        <div className="portlet-body">
          <div className="toolbar right">
            <button type="button" className="btn yellow">Print Manifest</button>
            <button type="button" className="btn red">Bulk Re-Fax</button>
            <button type="button" className="btn light-blue">Print Selected Records</button>
            <button type="button" className="btn orange">Print Selected Reports</button>
          </div>
          {error && <p className="error">{error.message}</p>}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><input type="checkbox" /></th>
                  <th>Flag</th><th>Order #</th><th>Accession #</th><th>First Name</th><th>Last Name</th><th>Date of Birth</th>
                  <th>Status</th><th>Billing Status</th><th>Requisition File</th><th>Reference Lab</th><th>Action</th>
                  <th>Requisition Type</th><th>Test Type</th><th>Tests</th><th>Date of Collection</th><th>Time of C</th><th>TAT</th>
                  <th>Physician Name</th><th>Facility</th><th>Ins.Type</th><th>Added By</th><th>Added Date</th>
                  <th>Accessioned By</th><th>Accessioned Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><input type="checkbox" /></td>
                    <td></td>
                    <td>{r.order_no}</td>
                    <td><span className="acc">{r.accession}</span></td>
                    <td>{r.first_name}</td>
                    <td>{r.last_name}</td>
                    <td>{fmtDate(r.dob)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td></td>
                    <td>{r.pdf_path && <a href={`/api/requisitions/${r.order_no}/pdf`} target="_blank" title={r.file_name ?? ""}><PdfIcon color="#d9342b" /></a>}</td>
                    <td>Genetic Technological Innovations</td>
                    <td>
                      {r.status === AFTER_ENTRY && <form action={checkIn.bind(null, r.order_no)}><button className="btn green">Check In</button></form>}
                      {r.status === "Missing info" && <Link href={`/pre-accessioning/${r.order_no}`} className="btn red">Missing Info</Link>}
                    </td>
                    <td>{r.requisition_type}</td>
                    <td>{r.test_type}</td>
                    <td className="pre">{r.tests}</td>
                    <td>{fmtDate(r.collection_date)}</td>
                    <td>{r.collection_time?.slice(0, 5)}</td>
                    <td>{tat(r)}</td>
                    <td>{r.physician_name}</td>
                    <td>{r.facility}</td>
                    <td>{r.ins_type}</td>
                    <td>{r.added_by}</td>
                    <td>{fmtDateTime(r.added_at)}</td>
                    <td>{r.accessioned_by}</td>
                    <td>{fmtDateTime(r.accessioned_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="footer-note">Showing {rows.length ? 1 : 0} to {rows.length} of {rows.length} entries</div>
        </div>
      </div>
    </>
  );
}
