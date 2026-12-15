import { createClient } from "@supabase/supabase-js";
import { ENTRY_FIELDS, type EntryKey } from "./fields";

export { ENTRY_FIELDS, type EntryKey };

export const BUCKET = "requisitions";

export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set");
  return createClient(url, key, { auth: { persistSession: false } });
}

export type Requisition = {
  id: number;
  order_no: string;
  accession: string | null;
  status: string;
  pdf_path: string | null;
  file_name: string | null;
  first_name: string | null;
  last_name: string | null;
  dob: string | null;
  gender: string | null;
  phone: string | null;
  address: string | null;
  physician_name: string | null;
  physician_npi: string | null;
  facility: string | null;
  requisition_type: string;
  test_type: string | null;
  tests: string | null;
  diagnoses: string | null;
  specimen_type: string | null;
  collection_date: string | null;
  collection_time: string | null;
  ins_type: string | null;
  insurance_provider: string | null;
  policy_number: string | null;
  added_by: string | null;
  added_at: string;
  accessioned_by: string | null;
  accessioned_at: string | null;
  checked_in_at: string | null;
};

/** After data entry the order waits for its specimen; Check In moves it to Processing. */
export const AFTER_ENTRY = "Pending Specimen Collection";
export const AFTER_CHECK_IN = "Processing";

/**
 * Accession like the lab's: T (toxicology) or B (blood) + MMDDYY + sequence,
 * e.g. T1214260001. Used only when no specimen ID was submitted with the order.
 */
export function accessionFor(id: number, requisitionType: string | null, at = new Date()) {
  const mmddyy = `${at.getMonth() + 1}`.padStart(2, "0") + `${at.getDate()}`.padStart(2, "0") + `${at.getFullYear() % 100}`.padStart(2, "0");
  return `${/tox/i.test(requisitionType ?? "") ? "T" : "B"}${mmddyy}${String(id % 10000).padStart(4, "0")}`;
}

/** A submitted specimen ID, if it looks like one (letters then digits, e.g. T1212260023). */
const specimenAccession = (v: unknown) => (typeof v === "string" && /^[A-Z]{1,2}\d{6,}$/.test(v.trim().toUpperCase()) ? v.trim().toUpperCase() : null);

/** Normalises submitted values: trims, joins arrays with new lines, "" → null. Unknown keys are dropped. */
export function cleanEntry(input: Record<string, unknown>) {
  const out: Partial<Record<EntryKey, string | null>> = {};
  for (const { key } of ENTRY_FIELDS) {
    if (!(key in input)) continue;
    const raw = input[key];
    const text = Array.isArray(raw) ? raw.map(String).join("\n") : raw == null ? "" : String(raw);
    out[key] = text.trim() || null;
  }
  return out;
}

export function missingRequired(entry: Partial<Record<EntryKey, string | null>>) {
  return ENTRY_FIELDS.filter((f) => "required" in f && f.required && !entry[f.key]).map((f) => f.key);
}

/**
 * Fills a pre-accessioned order and moves it on. Shared by the Continue page and the API.
 * Only an order still in "Missing info" can be completed, so a repeated submit cannot overwrite one.
 */
export async function completeOrder(orderNo: string, input: Record<string, unknown>, by: string) {
  const entry = cleanEntry(input);
  const missing = missingRequired(entry);
  if (missing.length) return { ok: false as const, status: 400, error: `Missing required fields: ${missing.join(", ")}` };

  // The accession is given when the order is filled in: the specimen ID on the
  // requisition (sent by TrueMed Capture), else one generated for its type.
  const submitted = specimenAccession(input.accession);
  const { data, error } = await db()
    .from("requisitions")
    .update({ ...entry, ...(submitted ? { accession: submitted } : {}), status: AFTER_ENTRY, accessioned_by: by, accessioned_at: new Date().toISOString() })
    .eq("order_no", orderNo)
    .eq("status", "Missing info")
    .select()
    .maybeSingle();
  if (error) return { ok: false as const, status: 500, error: error.message };
  if (!data) {
    const { data: existing } = await db().from("requisitions").select("status").eq("order_no", orderNo).maybeSingle();
    return existing
      ? { ok: false as const, status: 409, error: `Order ${orderNo} is already "${existing.status}"` }
      : { ok: false as const, status: 404, error: `Order ${orderNo} not found` };
  }
  let requisition = data as Requisition;
  if (!requisition.accession) {
    const { data: withAccession } = await db()
      .from("requisitions")
      .update({ accession: accessionFor(requisition.id, requisition.requisition_type) })
      .eq("id", requisition.id)
      .select()
      .single();
    if (withAccession) requisition = withAccession as Requisition;
  }
  return { ok: true as const, requisition };
}

export function fmtDate(v: string | null) {
  if (!v) return "";
  const [y, m, d] = v.slice(0, 10).split("-");
  return `${Number(m)}/${Number(d)}/${y}`;
}

export function fmtDateTime(v: string | null) {
  return v ? new Date(v).toLocaleString("en-US", { timeZone: "America/New_York" }) : "";
}
