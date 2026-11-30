import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CONCEPT_SCENARIOS } from "@/components/sql-3d-engine/concept-scenarios";
import { LessonSteps } from "@/components/LessonSteps";
import { ProblemViewer } from "@/components/ProblemViewer";
import { getConceptErdScenario } from "@/data/concept-erd";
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

  return (
    <>
      <p className="crumbs">
        <Link href="/concepts">Learn SQL</Link> / {concept.group}
      </p>
      <p className="course-eyebrow">LESSON {folder.lessons.indexOf(concept) + 1} / {folder.lessons.length} IN THIS FOLDER</p>

      <h1>
        {concept.title} <span className={`badge ${concept.level}`}>{concept.level}</span>
      </h1>

      <p className="lead">
        <strong>{concept.summary}</strong>
      </p>

      {concept.prerequisites.length > 0 && (
        <p className="muted">
          Read first:{" "}
          {concept.prerequisites.map((preSlug, i) => {
            const pre = getCourseLesson(preSlug);
            return (
              <span key={preSlug}>
                {i > 0 && ", "}
                <Link href={`/concepts/${preSlug}`}>{pre?.title ?? preSlug}</Link>
              </span>
            );
          })}
        </p>
      )}

      <LessonSteps key={slug} steps={[
        { title: "Understand the idea", content: <>{concept.explanation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</> },
        ...(erd ? [{ title: "Watch the rows", content: <>
          <p className="muted">Press Play or step through the diagram to see what changes in the example.</p>
          <ProblemViewer erdScenario={erd} scenario={CONCEPT_SCENARIOS[slug]} />
        </> }] : []),
        { title: "Read the SQL example", content: <><pre><code>{concept.example.sql}</code></pre><p>{concept.example.note}</p></> },
        { title: "Review common mistakes", content: <><ul>{concept.pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}</ul>
          {relatedProblems.length > 0 && <><h3>Try it in SQL 50</h3><ul className="pill-list">
            {relatedProblems.map((problem) => <li key={problem.id}><Link href={`/problems/${problem.id}`}>{problem.id} {problem.title}</Link></li>)}
          </ul></>}
        </> },
      ]} />

      <hr style={{ margin: "2rem 0", borderColor: "var(--border)", borderStyle: "solid" }} />

      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        {previous ? (
          <Link href={`/concepts/${previous.slug}`}>
            ← {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/concepts/${next.slug}`}>
            {next.title} →
          </Link>
        )}
      </div>
    </>
  );
}
