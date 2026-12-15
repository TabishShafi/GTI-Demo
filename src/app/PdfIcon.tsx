/** GTI's requisition-file icon: a page with a folded corner and "PDF" on a band. */
export function PdfIcon({ color }: { color: string }) {
  return (
    <svg width="22" height="26" viewBox="0 0 22 26" aria-label="PDF" role="img">
      <path d="M2 1h12l6 6v18H2z" fill="#fff" stroke={color} strokeWidth="1.5" />
      <path d="M14 1v6h6" fill="none" stroke={color} strokeWidth="1.5" />
      <rect x="0" y="12" width="18" height="8" rx="1" fill={color} />
      <text x="9" y="18.4" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">PDF</text>
    </svg>
  );
}
