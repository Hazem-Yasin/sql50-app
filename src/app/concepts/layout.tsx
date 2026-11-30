import type { ReactNode } from "react";
import { CourseShell } from "@/components/CourseShell";

export default function ConceptsLayout({ children }: { children: ReactNode }) {
  return <CourseShell>{children}</CourseShell>;
}