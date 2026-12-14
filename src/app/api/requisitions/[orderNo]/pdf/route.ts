import { BUCKET, db } from "@/lib/db";

export async function GET(_req: Request, ctx: RouteContext<"/api/requisitions/[orderNo]/pdf">) {
  const { orderNo } = await ctx.params;
  const { data: row } = await db().from("requisitions").select("pdf_path").eq("order_no", orderNo).maybeSingle();
  if (!row?.pdf_path) return Response.json({ error: `No PDF for ${orderNo}` }, { status: 404 });
  const { data, error } = await db().storage.from(BUCKET).download(row.pdf_path);
  if (error || !data) return Response.json({ error: error?.message ?? "Download failed" }, { status: 500 });
  return new Response(data, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${orderNo}.pdf"` } });
}
