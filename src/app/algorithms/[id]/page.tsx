import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DsaGuide } from "@/components/DsaGuide";
import { DsaSolution } from "@/components/DsaSolution";
import { dsaArabic } from "@/data/dsa-arabic";
import { getDsaTopic } from "@/data/dsa-curriculum";
import { getDsaExplanation } from "@/data/dsa-explanations";
import { getDsaSolution } from "@/data/dsa-solutions";
import { dsaLeetcodeUrl, dsaProblems, getDsaProblem } from "@/data/leetcode75";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return dsaProblems.map((problem) => ({ id: String(problem.id) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const problem = getDsaProblem(Number((await params).id));
  return problem ? { title: `${problem.id}. ${problem.title}` } : {};
}

export default async function DsaProblemPage({ params }: PageProps) {
  const id = Number((await params).id);
  const problem = getDsaProblem(id);
  const info = getDsaExplanation(id);
  const arabic = dsaArabic[id];
  const solution = getDsaSolution(id);
  if (!problem || !info || !arabic || !solution) notFound();
  const index = dsaProblems.indexOf(problem);
  const previous = dsaProblems[index - 1];
  const next = dsaProblems[index + 1];

  return (
    <article className="lesson-article">
      <header className="lesson-intro">
        <p className="crumbs"><Link href="/algorithms">LeetCode 75</Link> / {problem.group}</p>
        <h1>{problem.id}. {problem.title} <span className={`badge ${problem.difficulty}`}>{problem.difficulty}</span></h1>
        <p><a href={dsaLeetcodeUrl(problem)} target="_blank" rel="noopener noreferrer">Open on LeetCode ↗</a></p>
      </header>
      <section id="topics">
        <h2>Study these topics first</h2>
        <ul className="pill-list">
          {info.topics.map((slug) => <li key={slug}><Link href={`/algorithms/topics/${slug}`}>{getDsaTopic(slug)?.title ?? slug}</Link></li>)}
        </ul>
        <p className="muted">LeetCode tags: {problem.tags.join(", ")}</p>
      </section>
      <DsaGuide
        en={{ goal: info.goal, idea: info.idea, pitfalls: info.pitfalls }}
        ar={{ goal: arabic.goal, idea: arabic.idea, pitfalls: arabic.pitfalls }}
      />
      <section id="complexity"><h2>Target complexity</h2><p>Time <code>{info.time}</code> · Space <code>{info.space}</code></p></section>
      <DsaSolution code={solution} />
      <nav className="lesson-neighbors" aria-label="Previous and next problems">
        {previous && <Link className="card" href={`/algorithms/${previous.id}`}><span>← Previous problem</span><strong>{previous.id}. {previous.title}</strong></Link>}
        {next && <Link className="card" href={`/algorithms/${next.id}`}><span>Next problem →</span><strong>{next.id}. {next.title}</strong></Link>}
      </nav>
    </article>
  );
}
