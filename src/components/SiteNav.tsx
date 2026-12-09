"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { href: "/concepts", label: "Learn SQL", paths: ["/", "/concepts"] },
  { href: "/problems", label: "SQL 50", paths: ["/problems"] },
  { href: "/algorithms", label: "LeetCode 75", paths: ["/algorithms"] },
  { href: "/playground", label: "Playground", paths: ["/playground"] },
  { href: "/verify", label: "Verify", paths: ["/verify"] },
  { href: "/certificate", label: "Certificate", paths: ["/certificate"] },
];

export function SiteNav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main">
      {sections.map(({ href, label, paths }) => (
        <Link key={href} href={href} aria-current={paths.some((p) => path === p || path.startsWith(`${p}/`)) ? (path === href ? "page" : "location") : undefined}>{label}</Link>
      ))}
    </nav>
  );
}