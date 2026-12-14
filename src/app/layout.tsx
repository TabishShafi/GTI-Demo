import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "GTI Portal (Demo)" };

const MENU = ["Dashboard", "PowerBI Dashboard", "Task Tracker", "Facility"];
const REQUISITION_LINKS: [string, string | null][] = [
  ["View Requisitions", "/requisitions"],
  ["View Billing Requisition", null],
  ["Bulk Check In", null],
  ["New PGX", null],
  ["New NGS", null],
  ["New PCR", null],
  ["New Tox", null],
  ["New Core", null],
  ["Pending Requisition", null],
  ["Pre Accessioning Requisitions", "/pre-accessioning"],
  ["Rejection / Disclaimer / On Hold List", null],
  ["Pending Rejection Approval", null],
  ["Reports", null],
  ["Bulk Create Orders", null],
  ["Work Log", null],
];
const MENU_AFTER = ["Sales Management", "Admin", "Supply Management", "Marketing", "Shipping & Pickup", "Core LIS", "Toxicology LIS", "NGS LIS", "Patients", "Eligibility", "Logs", "Support"];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/pre-accessioning" className="logo">GTI</Link>
          <span className="demo-tag">DEMO — sample data only</span>
          <span className="user">demo user ▾</span>
        </header>
        <div className="shell">
          <nav className="sidebar">
            {MENU.map((m) => <div key={m} className="menu-item">{m}</div>)}
            <div className="menu-item active">Requisitions ▾</div>
            {REQUISITION_LINKS.map(([label, href]) =>
              href ? <Link key={label} href={href} className="sub-item">{label}</Link> : <div key={label} className="sub-item muted">{label}</div>
            )}
            {MENU_AFTER.map((m) => <div key={m} className="menu-item">{m}</div>)}
          </nav>
          <main className="content">{children}</main>
        </div>
      </body>
    </html>
  );
}
