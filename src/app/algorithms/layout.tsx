import type { ReactNode } from "react";
import { CourseShell } from "@/components/CourseShell";

export default function AlgorithmsLayout({ children }: { children: ReactNode }) {
  return <CourseShell track="algorithms">{children}</CourseShell>;
}
