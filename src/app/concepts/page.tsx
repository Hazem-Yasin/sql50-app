import type { Metadata } from "next";
import { CourseOverview } from "@/components/CourseOverview";

export const metadata: Metadata = {
  title: "Learn SQL",
  description: "Browse a hands-on SQL curriculum, from tables and queries to transactions, indexes, and query plans.",
};

export default function ConceptsPage() {
  return <CourseOverview />;
}