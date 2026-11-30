import type { ReactNode } from "react";
import { courseFolders } from "@/data/curriculum";
import { categories, problems } from "@/data/problems";
import { CourseSidebar } from "./CourseSidebar";

const navigation = {
  learn: {
    progressKind: "reviewed" as const,
    title: "Course folders",
    countLabel: "modules",
    navLabel: "SQL course curriculum",
    overview: { href: "/concepts", title: "Course overview" },
    folders: courseFolders.map(({ title, lessons }) => ({
      title,
      items: lessons.map(({ slug, title }) => ({ href: `/concepts/${slug}`, title })),
    })),
  },
  practice: {
    progressKind: "samplePassed" as const,
    title: "SQL 50 folders",
    countLabel: "categories",
    navLabel: "SQL 50 problem folders",
    overview: { href: "/problems", title: "Practice overview" },
    folders: categories.map(({ name }) => ({
      title: name,
      items: problems.filter((problem) => problem.category === name)
        .map(({ id, title }) => ({ href: `/problems/${id}`, title: `${id}. ${title}` })),
    })),
  },
};

export function CourseShell({ children, track = "learn" }: { children: ReactNode; track?: keyof typeof navigation }) {
  return (
    <div className="course-shell">
      <CourseSidebar {...navigation[track]} />
      <div className="course-content">{children}</div>
    </div>
  );
}