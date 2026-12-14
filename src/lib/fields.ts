/** The data-entry fields: the form on the Continue page and the body of PUT /api/requisitions/{orderNo}. */
export const ENTRY_FIELDS = [
  { key: "first_name", label: "First Name", required: true },
  { key: "last_name", label: "Last Name", required: true },
  { key: "dob", label: "Date of Birth", type: "date", required: true },
  { key: "gender", label: "Gender" },
  { key: "phone", label: "Phone" },
  { key: "address", label: "Address" },
  { key: "physician_name", label: "Physician Name", required: true },
  { key: "physician_npi", label: "Physician NPI" },
  { key: "facility", label: "Facility", required: true },
  { key: "requisition_type", label: "Requisition Type" },
  { key: "test_type", label: "Test Type" },
  { key: "tests", label: "Tests Ordered (one per line)", type: "textarea", required: true },
  { key: "diagnoses", label: "Diagnosis Codes (one per line)", type: "textarea" },
  { key: "specimen_type", label: "Specimen Type" },
  { key: "collection_date", label: "Date of Collection", type: "date" },
  { key: "collection_time", label: "Time of Collection", type: "time" },
  { key: "ins_type", label: "Ins. Type" },
  { key: "insurance_provider", label: "Insurance Provider" },
  { key: "policy_number", label: "Policy Number" },
] as const;

export type EntryKey = (typeof ENTRY_FIELDS)[number]["key"];
