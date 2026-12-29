const iconPaths = {
  dashboard: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="11" width="7" height="10" rx="1" />
      <rect x="3" y="14" width="8" height="7" rx="1" />
    </>
  ),
  transactions: (
    <>
      <path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
    </>
  ),
  daily: (
    <>
      <path d="M9 6h12M9 12h12M9 18h12" />
      <path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" />
    </>
  ),
  monthly: (
    <>
      <path d="M4 20V5M4 20h17" />
      <path d="M8 16v-4M13 16V8M18 16v-7" />
    </>
  ),
  status: (
    <>
      <path d="M5 9.5C5 7 8.1 5 12 5s7 2 7 4.5v5c0 2.5-3.1 4.5-7 4.5-2.4 0-4.5-.8-5.8-2H3v-4H2v-3h3z" />
      <path d="M19 10h2v4h-2M9 5l1-2h4l1 2M15 10h.01" />
    </>
  ),
  accounts: (
    <>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v16H6.5A2.5 2.5 0 0 1 4 17.5z" />
      <path d="M4 7h13a2 2 0 0 1 2 2v3h-5a2 2 0 0 0 0 4h5M15 14h.01" />
    </>
  ),
  deposits: (
    <>
      <path d="M4 9h16v10H4z" />
      <path d="M7 9V6h10v3M8 13h8M12 11v6M9.5 15.5h5" />
    </>
  ),
  loans: (
    <>
      <circle cx="8" cy="6" r="3" />
      <path d="M2.5 19c.6-3 2.4-5 5.5-5 1.6 0 2.9.5 3.9 1.4M13 8h7M17 5l3 3-3 3M12 19h8" />
      <path d="m11 17 2-2 2 2-4 4-4-4 2-2" />
    </>
  ),
  bookmarks: (
    <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z" />
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
};

export default function NavIcon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {iconPaths[name]}
    </svg>
  );
}
