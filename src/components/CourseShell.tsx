import type { ReactNode } from "react";
import { courseFolders } from "@/data/curriculum";
import { dsaTopicFolders } from "@/data/dsa-curriculum";
import { dsaGroups } from "@/data/leetcode75";
import { categories, problems } from "@/data/problems";
import { CourseSidebar } from "./CourseSidebar";

const navigation = {
  algorithms: {
    title: "LeetCode 75 folders",
    countLabel: "folders",
    navLabel: "LeetCode 75 topics and problems",
    overview: { href: "/algorithms", title: "LeetCode 75 overview" },
    folders: [
      ...dsaTopicFolders.map(({ title, topics }) => ({
        title: `${title} · topics`,
        items: topics.map(({ slug, title }) => ({ href: `/algorithms/topics/${slug}`, title })),
      })),
      ...dsaGroups.map(({ name, problems }) => ({
        title: `${name} · problems`,
        items: problems.map(({ id, title }) => ({ href: `/algorithms/${id}`, title: `${id}. ${title}` })),
      })),
    ],
  },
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