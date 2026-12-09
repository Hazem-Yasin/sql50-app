import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dsaTopicList, getDsaTopic } from "@/data/dsa-curriculum";
import { dsaExplanations } from "@/data/dsa-explanations";
import { getDsaProblem } from "@/data/leetcode75";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return dsaTopicList.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const topic = getDsaTopic((await params).slug);
  return topic ? { title: topic.title, description: topic.summary } : {};
}

export default async function DsaTopicPage({ params }: PageProps) {
  const topic = getDsaTopic((await params).slug);
  if (!topic) notFound();
  const related = dsaExplanations
    .filter((entry) => entry.topics.includes(topic.slug))
    .map((entry) => getDsaProblem(entry.id))
    .filter((problem) => problem !== undefined);

  return (
    <article className="lesson-article">
      <header className="lesson-intro">
        <p className="crumbs"><Link href="/algorithms">LeetCode 75</Link> / {topic.folder}</p>
        <p className="course-eyebrow">TOPIC</p>
        <h1>{topic.title}</h1>
        <p className="lead"><strong>{topic.summary}</strong></p>
        {topic.prerequisites.length > 0 && (
          <p className="muted">
            Read first:{" "}
            {topic.prerequisites.map((slug, i) => (
              <span key={slug}>{i > 0 && ", "}<Link href={`/algorithms/topics/${slug}`}>{getDsaTopic(slug)?.title ?? slug}</Link></span>
            ))}
          </p>
        )}
      </header>
      <section id="idea"><h2>Understand the idea</h2>{topic.explanation.map((text) => <p key={text}>{text}</p>)}</section>
      <section id="template"><h2>Pattern template</h2><pre tabIndex={0} aria-label="Pattern template"><code>{topic.template}</code></pre></section>
      <section id="when"><h2>When to use it</h2><ul>{topic.whenToUse.map((text) => <li key={text}>{text}</li>)}</ul></section>
      <section id="mistakes"><h2>Common mistakes</h2><ul>{topic.pitfalls.map((text) => <li key={text}>{text}</li>)}</ul></section>
      {related.length > 0 && (
        <section id="practice">
          <h2>Practice with these problems</h2>
          <ul className="pill-list">{related.map((problem) => <li key={problem.id}><Link href={`/algorithms/${problem.id}`}>{problem.id} {problem.title}</Link></li>)}</ul>
        </section>
      )}
    </article>
  );
}
