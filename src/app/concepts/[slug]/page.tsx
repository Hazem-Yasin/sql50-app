import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CONCEPT_SCENARIOS } from "@/components/sql-3d-engine/concept-scenarios";
import { LessonSections } from "@/components/LessonSections";
import { ProblemViewer } from "@/components/ProblemViewer";
import { PredictResult } from "@/components/PredictResult";
import { LessonReview } from "@/components/StudyProgress";
import { getConceptErdScenario } from "@/data/concept-erd";
import { conceptPredictions } from "@/data/concept-predictions";
import { concepts } from "@/data/concepts";
import { courseFolders, courseLessons, getCourseLesson } from "@/data/curriculum";
import { getProblem } from "@/data/problems";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return courseLessons.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const concept = getCourseLesson(slug);
  if (!concept) return {};
  return {
    title: concept.title,
    description: concept.summary,
  };
}

export default async function ConceptDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const concept = getCourseLesson(slug);
  if (!concept) notFound();

  const index = courseLessons.indexOf(concept);
  const previous = courseLessons[index - 1];
  const next = courseLessons[index + 1];
  const folder = courseFolders.find((item) => item.title === concept.group)!;
  const erd = concepts.some((item) => item.slug === slug) ? getConceptErdScenario(concept) : undefined;
  const relatedProblems = concept.problems.map(getProblem).filter((problem) => problem !== undefined);
  const prediction = conceptPredictions[slug];

  return (
    <article className="lesson-article">
      <header className="lesson-intro">
        <p className="crumbs">
          <Link href="/concepts">Learn SQL</Link> / {concept.group}
        </p>
        <p className="course-eyebrow">LESSON {folder.lessons.indexOf(concept) + 1} / {folder.lessons.length} IN THIS FOLDER</p>
        <h1>{concept.title} <span className={`badge ${concept.level}`}>{concept.level}</span></h1>
        <p className="lead"><strong>{concept.summary}</strong></p>
        {concept.prerequisites.length > 0 && (
          <p className="muted">
            Read first:{" "}
            {concept.prerequisites.map((preSlug, i) => (
              <span key={preSlug}>
                {i > 0 && ", "}
                <Link href={`/concepts/${preSlug}`}>{getCourseLesson(preSlug)?.title ?? preSlug}</Link>
              </span>
            ))}
          </p>
        )}
      </header>

      <LessonSections sections={[
        { id: "idea", title: "Understand the idea", content: <>{concept.explanation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</> },
        ...(erd && prediction ? [{ id: "prediction", title: "Predict the result", content: <PredictResult key={slug} prediction={prediction} /> }] : []),
        ...(erd ? [{ id: "visualization", title: "Watch the rows", content: <>
          <p className="muted">Press Play or step through the diagram to see what changes in the example.</p>
          <ProblemViewer erdScenario={erd} scenario={CONCEPT_SCENARIOS[slug]} />
        </> }] : []),
        { id: "sql-example", title: "Read the SQL example", content: <><pre tabIndex={0} aria-label="PostgreSQL example"><code>{concept.example.sql}</code></pre><p>{concept.example.note}</p></> },
        { id: "common-mistakes", title: "Review common mistakes", content: <ul>{concept.pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}</ul> },
        ...(relatedProblems.length ? [{ id: "practice", title: "Try it in SQL 50", content: <ul className="pill-list">
            {relatedProblems.map((problem) => <li key={problem.id}><Link href={`/problems/${problem.id}`}>{problem.id} {problem.title}</Link></li>)}
        </ul> }] : []),
      ]} />
      <LessonReview slug={slug} />

      <nav className="lesson-neighbors" aria-label="Previous and next lessons">
        {previous && (
          <Link className="card" href={`/concepts/${previous.slug}`}>
            <span>← Previous lesson</span>
            <strong>{previous.title}</strong>
          </Link>
        )}
        {next && (
          <Link className="card" href={`/concepts/${next.slug}`}>
            <span>Next lesson →</span>
            <strong>{next.title}</strong>
          </Link>
        )}
      </nav>
    </article>
  );
}
