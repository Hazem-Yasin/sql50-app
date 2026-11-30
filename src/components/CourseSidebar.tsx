"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export interface CourseFolderNav {
  title: string;
  lessons: { slug: string; title: string }[];
}

export function CourseSidebar({ folders }: { folders: CourseFolderNav[] }) {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string>();
  const mobileOpen = openForPath === pathname;
  const current = pathname.split("/")[2];
  const active = folders.find((folder) => folder.lessons.some((lesson) => lesson.slug === current)) ?? folders[0];

  return (
    <aside className="course-sidebar">
      <div className="course-sidebar-title">Course folders <span>{folders.length} modules</span></div>
      <button type="button" className="course-folder-toggle" aria-expanded={mobileOpen} aria-controls="course-folders"
        onClick={() => setOpenForPath(mobileOpen ? undefined : pathname)}>
        Course folders <span>{mobileOpen ? "−" : "+"}</span>
      </button>
      <nav id="course-folders" aria-label="SQL course curriculum" className="course-folders" data-mobile-open={mobileOpen} key={pathname}>
        <Link className="course-overview-link" href="/concepts" aria-current={current ? undefined : "page"} onClick={() => setOpenForPath(undefined)}>Course overview</Link>
        {folders.map((folder, i) => (
          <details key={folder.title} className="course-folder" open={folder === active}>
            <summary>
              <span className="folder-icon" aria-hidden="true" />
              <span>{String(i + 1).padStart(2, "0")} · {folder.title}</span>
              <span className="folder-count">{folder.lessons.length}</span>
            </summary>
            <ul>
              {folder.lessons.map((lesson) => (
                <li key={lesson.slug}>
                  <Link href={`/concepts/${lesson.slug}`} aria-current={lesson.slug === current ? "page" : undefined} onClick={() => setOpenForPath(undefined)}>{lesson.title}</Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
    </aside>
  );
}