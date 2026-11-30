import type { ReactNode } from "react";
import { courseFolders } from "@/data/curriculum";
import { CourseSidebar } from "./CourseSidebar";

const navigation = courseFolders.map(({ title, lessons }) => ({ title, lessons: lessons.map(({ slug, title }) => ({ slug, title })) }));

export function CourseShell({ children }: { children: ReactNode }) {
  return (
    <div className="course-shell">
      <CourseSidebar folders={navigation} />
      <div className="course-content">{children}</div>
    </div>
  );
}