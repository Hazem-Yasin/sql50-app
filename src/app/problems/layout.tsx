import type { ReactNode } from "react";
import { CourseShell } from "@/components/CourseShell";

export default function ProblemsLayout({ children }: { children: ReactNode }) {
  return <CourseShell track="practice">{children}</CourseShell>;
}