import { completeOrder, db } from "@/lib/db";

/** Current state of one order (TrueMed Capture can poll this after submitting). */
export async function GET(_req: Request, ctx: RouteContext<"/api/requisitions/[orderNo]">) {
  const { orderNo } = await ctx.params;
  const { data, error } = await db().from("requisitions").select("*").eq("order_no", orderNo).maybeSingle();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!data) return Response.json({ error: `Order ${orderNo} not found` }, { status: 404 });
  return Response.json({ requisition: data });
}

/**
 * TrueMed Capture submits the reviewed data here. Body: JSON with the data-entry keys
 * (first_name, last_name, dob, physician_name, facility, tests, …; tests/diagnoses may be arrays).
 * 200 → the order moved to "Pending Specimen Collection"; 409 → it was already completed.
 */
export async function PUT(req: Request, ctx: RouteContext<"/api/requisitions/[orderNo]">) {
  const { orderNo } = await ctx.params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "Body must be a JSON object" }, { status: 400 });
  const result = await completeOrder(orderNo, body, "Automation | TrueMed Capture");
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ requisition: result.requisition });
}
