"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useStudyProgress } from "@/lib/study-progress";

export interface CourseFolderNav {
  title: string;
  items: { href: string; title: string }[];
}

interface CourseSidebarProps {
  folders: CourseFolderNav[];
  title: string;
  countLabel: string;
  navLabel: string;
  overview: { href: string; title: string };
  progressKind?: "reviewed" | "samplePassed";
}

export function CourseSidebar({ folders, title, countLabel, navLabel, overview, progressKind }: CourseSidebarProps) {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string>();
  const mobileOpen = openForPath === pathname;
  const active = folders.find((folder) => folder.items.some((item) => item.href === pathname)) ?? folders[0];
  const progress = useStudyProgress();
  const completed = new Set(progressKind ? progress[progressKind] : []);
  const progressLabel = progressKind === "reviewed" ? "reviewed" : "sample passed";

  return (
    <aside className="course-sidebar">
      <div className="course-sidebar-title">{title} <span>{folders.length} {countLabel}</span></div>
      <button type="button" className="course-folder-toggle" aria-expanded={mobileOpen} aria-controls="course-folders"
        onClick={() => setOpenForPath(mobileOpen ? undefined : pathname)}>
        {title} <span aria-hidden="true">{mobileOpen ? "−" : "+"}</span>
      </button>
      <nav id="course-folders" aria-label={navLabel} className="course-folders" data-mobile-open={mobileOpen} key={pathname}>
        <Link className="course-overview-link" href={overview.href} aria-current={pathname === overview.href ? "page" : undefined}
          onClick={() => setOpenForPath(undefined)}>{overview.title}</Link>
        {progressKind && <p className="folder-progress-label">{progressKind === "reviewed" ? "Lessons reviewed" : "Sample checks passed"}</p>}
        {folders.map((folder, i) => (
          <details key={folder.title} className="course-folder" open={folder === active}>
            <summary>
              <span className="folder-icon" aria-hidden="true" />
              <span>{String(i + 1).padStart(2, "0")} · {folder.title}</span>
              <span className="folder-count">{progressKind ? <>{folder.items.filter(({ href }) => completed.has(href)).length}/{folder.items.length}<span className="study-sr-only"> {progressLabel}</span></> : folder.items.length}</span>
            </summary>
            <ul>
              {folder.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={item.href === pathname ? "page" : undefined}
                    onClick={() => setOpenForPath(undefined)}>{item.title}{completed.has(item.href) && <span className="progress-mark" title={progressLabel}> ✓<span className="study-sr-only"> ({progressLabel})</span></span>}</Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
    </aside>
  );
}