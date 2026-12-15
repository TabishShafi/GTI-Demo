// Fills the demo portal with FAKE patients: orders in every status, each with a generated
// requisition PDF carrying the same fake details (so TrueMed Capture has forms to read).
//   node --env-file=.env.local scripts/seed.mjs [count]
// Refuses to run against any project but the demo one.
import { createClient } from "@supabase/supabase-js";

const DEMO_REF = "qtyudoikmvbewsrqrgej";
const url = process.env.SUPABASE_URL ?? "";
if (!url.includes(DEMO_REF)) throw new Error(`SUPABASE_URL is not the demo project (${DEMO_REF}) — refusing to seed`);
const db = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const COUNT = Number(process.argv[2] ?? 120);

const FIRST = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Daniel", "Nancy", "Matthew", "Lisa", "Anthony", "Betty", "Mark", "Sandra", "Steven", "Ashley", "Paul", "Emily", "Andrew", "Donna", "Kevin", "Michelle"];
const LAST = ["Testerson", "Sampleton", "Demoway", "Fakely", "Mockridge", "Placeholt", "Dummond", "Exampleby", "Pretendo", "Notreal", "Specimenson", "Trialford", "Proxley", "Fictor", "Stubbins", "Lorem", "Ipsumer", "Fauxman"];
const PHYSICIANS = [["Alan Demo, MD", "1000000001"], ["Grace Sample, DO", "1000000002"], ["Omar Testwell, MD", "1000000003"], ["Rita Mockley, NP", "1000000004"], ["Victor Placebo, MD", "1000000005"], ["Hannah Trial, PA-C", "1000000006"]];
const FACILITIES = ["Demo Family Clinic", "Sample Health Center", "Testville Internal Medicine", "Mock Valley Pain Management", "Placeholder Wellness Group"];
const TEST_SETS = [
  ["Core", "CMP Panel", ["CMP w/eGFR", "CBC w/o Diff", "Lipid Panel"]],
  ["Core", "Basic Wellness Panel", ["Basic Metabolic Panel", "Hemoglobin A1C", "TSH"]],
  ["Core", "Comprehensive Wellness Panel", ["CMP w/eGFR", "CBC with Diff", "Lipid Panel", "Vitamin D", "Vitamin B12"]],
  ["Core", "Individual Tests", ["Free T4", "TSH", "Ferritin"]],
  ["Tox", "Screening", ["TCUP 12 Panel", "Fentanyl", "Buprenorphine"]],
  ["PCR", "UTI", ["UTI by PCR w/Antibiotic Resistance"]],
  ["PCR", "Respiratory", ["QUAD Respiratory Panel"]],
  ["PGx", "Pharmacogenomics Panel", ["COMPREHENSIVE PGX PANEL"]],
];
const SPECIMEN = { Core: "Whole Blood (Lavender)", Tox: "Urine", PCR: "Swab", PGx: "Buccal Swab" };
const ICD = ["E11.9", "I10", "E78.5", "R53.83", "E55.9", "N39.0", "Z00.00", "F11.20", "J06.9", "E03.9"];
const INSURANCE = [["Medicare", "Medicare Part B"], ["Medicaid", "State Medicaid"], ["Commercial", "Blue Demo Shield"], ["Commercial", "Sample Health Plan"], ["Self Pay", null]];
const STREETS = ["Demo St", "Sample Ave", "Test Blvd", "Mock Ln", "Example Rd"];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const pad = (n, w = 2) => String(n).padStart(w, "0");
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const usDate = (iso) => { const [y, m, d] = iso.split("-"); return `${m}/${d}/${y}`; };
// T for toxicology, B for blood; only orders past data entry have one.
const accessionFor = (id, at, type) => `${/tox/i.test(type ?? "") ? "T" : "B"}${pad(at.getMonth() + 1)}${pad(at.getDate())}${pad(at.getFullYear() % 100)}${pad(id % 10000, 4)}`;

/** A one-page text PDF (Helvetica), built by hand so the script needs no PDF library. */
function pdf(lines) {
  const esc = (s) => s.replace(/[\\()]/g, (c) => `\\${c}`);
  let y = 760;
  const ops = lines.map(([text, size = 10, bold = false]) => {
    const op = `BT /${bold ? "F2" : "F1"} ${size} Tf 50 ${y} Td (${esc(text)}) Tj ET`;
    y -= size + 7;
    return op;
  }).join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    `<< /Length ${ops.length} >>\nstream\n${ops}\nendstream`,
  ];
  let out = "%PDF-1.4\n";
  const offsets = objects.map((body, i) => { const at = out.length; out += `${i + 1} 0 obj\n${body}\nendobj\n`; return at; });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${pad(o, 10)} 00000 n \n`).join("")}`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

function person() {
  const dob = new Date(1940 + Math.floor(Math.random() * 65), Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28));
  const [physician, npi] = pick(PHYSICIANS);
  const [reqType, testType, tests] = pick(TEST_SETS);
  const [insType, provider] = pick(INSURANCE);
  const collected = new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000);
  return {
    first_name: pick(FIRST), last_name: pick(LAST), dob: isoDate(dob), gender: Math.random() < 0.5 ? "Female" : "Male",
    phone: `555-01${pad(Math.floor(Math.random() * 100))}`, address: `${100 + Math.floor(Math.random() * 900)} ${pick(STREETS)}, Testville, GA 30000`,
    physician_name: physician, physician_npi: npi, facility: pick(FACILITIES),
    requisition_type: reqType, test_type: testType, tests: tests.join("\n"),
    diagnoses: [...new Set([pick(ICD), pick(ICD)])].join("\n"), specimen_type: SPECIMEN[reqType],
    collection_date: isoDate(collected), collection_time: `${pad(7 + Math.floor(Math.random() * 10))}:${pad(Math.floor(Math.random() * 60))}`,
    ins_type: insType, insurance_provider: provider, policy_number: provider ? `DEMO${Math.floor(Math.random() * 1e8)}` : null,
  };
}

function requisitionPdf(p) {
  return pdf([
    ["SAMPLE DOCUMENT - FAKE PATIENT - NOT FOR CLINICAL USE", 9, true],
    [`${p.facility} - Laboratory Requisition`, 16, true],
    ["PATIENT", 11, true],
    [`Name: ${p.last_name}, ${p.first_name}     DOB: ${usDate(p.dob)}     Gender: ${p.gender}`],
    [`Phone: ${p.phone}     Address: ${p.address}`],
    ["ORDERING PHYSICIAN", 11, true],
    [`${p.physician_name}     NPI: ${p.physician_npi}`],
    ["INSURANCE", 11, true],
    [p.insurance_provider ? `${p.ins_type}: ${p.insurance_provider}     Policy #: ${p.policy_number}` : "Self Pay"],
    [`TESTS ORDERED (${p.requisition_type} - ${p.test_type})`, 11, true],
    ...p.tests.split("\n").map((t) => [`[X] ${t}`]),
    ["DIAGNOSIS (ICD-10)", 11, true],
    [p.diagnoses.split("\n").join(", ")],
    ["SPECIMEN", 11, true],
    [`Type: ${p.specimen_type}     Collected: ${usDate(p.collection_date)} ${p.collection_time}`],
  ]);
}

// Status mix: ~40% waiting in Pre Accessioning, the rest completed at various stages.
function statusFor(i) {
  const r = i / COUNT;
  return r < 0.4 ? "Missing info" : r < 0.65 ? "Pending Specimen Collection" : r < 0.95 ? "Processing" : "Deleted";
}

let made = 0;
for (let i = 0; i < COUNT; i++) {
  const p = person();
  const status = statusFor(i);
  const addedAt = new Date(Date.now() - Math.floor(Math.random() * 7 * 86400000));
  const done = status === "Pending Specimen Collection" || status === "Processing";
  const accessionedAt = new Date(addedAt.getTime() + (1 + Math.random() * 70) * 3600000);
  const row = {
    status,
    file_name: `sftp_${isoDate(addedAt).replaceAll("-", "")}_${pad(i, 4)}.pdf`,
    added_by: "SFTP | Automation",
    added_at: addedAt.toISOString(),
    requisition_type: p.requisition_type,
    // Pre-accessioned orders have only the PDF; data entry fills the rest.
    ...(done ? { ...p, accessioned_by: Math.random() < 0.5 ? "Admin | Data Entry" : "Automation | TrueMed Capture", accessioned_at: accessionedAt.toISOString() } : {}),
    ...(status === "Processing" ? { checked_in_at: new Date(accessionedAt.getTime() + 2 * 3600000).toISOString() } : {}),
  };
  const { data: ins, error } = await db.from("requisitions").insert(row).select("id, order_no").single();
  if (error) throw new Error(error.message);
  const path = `${ins.order_no}.pdf`;
  const up = await db.storage.from("requisitions").upload(path, requisitionPdf(p), { contentType: "application/pdf", upsert: true });
  if (up.error) throw new Error(up.error.message);
  const { error: e2 } = await db.from("requisitions").update({ pdf_path: path, ...(done ? { accession: accessionFor(ins.id, addedAt, p.requisition_type) } : {}) }).eq("id", ins.id);
  if (e2) throw new Error(e2.message);
  made++;
  if (made % 20 === 0) console.log(`${made}/${COUNT}`);
}
const { count } = await db.from("requisitions").select("*", { count: "exact", head: true });
console.log(`Seeded ${made} fake orders. Table now has ${count} rows.`);
