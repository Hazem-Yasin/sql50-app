"use client";

import Link from "next/link";
import { useEffect } from "react";
import { rememberLesson, toggleLessonReviewed, useStudyProgress } from "@/lib/study-progress";

export function ContinueLearning({ lessons }: { lessons: { slug: string; title: string }[] }) {
  const { lastLesson } = useStudyProgress();
  const resume = lessons.find((lesson) => lesson.slug === lastLesson);
  return (
    <Link className="course-primary" href={`/concepts/${(resume ?? lessons[0]).slug}`}>
      {resume ? `Continue learning: ${resume.title} →` : "Start with Foundations →"}
    </Link>
  );
}

export function LessonReview({ slug }: { slug: string }) {
  const { reviewed } = useStudyProgress();
  useEffect(() => rememberLesson(slug), [slug]);
  const done = reviewed.includes(`/concepts/${slug}`);
  return (
    <div className="study-progress-panel">
      <label><input type="checkbox" checked={done} onChange={() => toggleLessonReviewed(slug)} /> Mark this lesson as reviewed</label>
      <p className="muted">Progress is saved in this browser only. No account needed.</p>
    </div>
  );
}

export function SamplePassBadge({ id }: { id: number }) {
  const { samplePassed } = useStudyProgress();
  return samplePassed.includes(`/problems/${id}`) ? <span className="badge EASY">Sample check passed</span> : null;
}