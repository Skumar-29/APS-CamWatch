"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Map" },
  { href: "/journey", label: "Journey" },
  { href: "/log", label: "Log" },
  { href: "/coverage", label: "Coverage" },
  { href: "/about", label: "About" },
];

export function NavBar() {
  const path = usePathname();
  return (
    <header className="topbar">
      <Link href="/" className="brand">
        APS T-CAM
      </Link>
      <nav className="nav" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
