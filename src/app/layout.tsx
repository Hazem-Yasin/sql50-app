import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { themeBootScript } from "@/lib/site-theme";
import "./globals.css";
import "./course.css";

const linkedin = "https://www.linkedin.com/in/hazem-ya-sin/";

export const metadata: Metadata = {
  title: {
    default: "SQL Workbench — Learn SQL step by step",
    template: "%s | SQL Workbench",
  },
  description:
    "A hands-on PostgreSQL course, interactive query diagrams, and a separate practice track for LeetCode SQL 50.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootScript }} /></head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header">
          <div className="inner">
            <Link href="/" className="brand">
              <Image src="/brand/sql-logo.svg" width={34} height={31} alt="" unoptimized />
              SQL Workbench
            </Link>
            <SiteNav />
            <div className="header-tools">
              <ThemeToggle />
              <a className="profile-link" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </header>
        <main id="main-content" className="container" tabIndex={-1}>{children}</main>
        <footer className="footer">
          Built by <a href={linkedin} target="_blank" rel="noopener noreferrer">Hazem Yasin on LinkedIn</a>. SQL examples use PostgreSQL.
        </footer>
      </body>
    </html>
  );
}
