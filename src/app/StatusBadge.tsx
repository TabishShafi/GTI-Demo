const COLORS: Record<string, string> = {
  "Missing info": "#f1c40f",
  "Pending Specimen Collection": "#f39c12",
  "New Order": "#f39c12",
  Processing: "#3598dc",
  Validated: "#555",
  Deleted: "#e7505a",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className="badge" style={{ background: COLORS[status] ?? "#888" }}>{status}</span>;
}
