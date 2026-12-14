import { db } from "@/lib/db";

/** Orders waiting for data entry — what TrueMed Capture pulls. */
export async function GET() {
  const { data, error } = await db()
    .from("requisitions")
    .select("order_no, accession, status, requisition_type, file_name, added_at")
    .eq("status", "Missing info")
    .not("pdf_path", "is", null)
    .order("id");
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({
    orders: (data ?? []).map((r) => ({
      orderNo: r.order_no,
      accession: r.accession,
      status: r.status,
      requisitionType: r.requisition_type,
      fileName: r.file_name,
      addedAt: r.added_at,
      pdfUrl: `/api/requisitions/${r.order_no}/pdf`,
    })),
  });
}
