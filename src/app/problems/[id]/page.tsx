import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { concepts } from "@/data/concepts";
import { getProblem, leetcodeUrl, problems } from "@/data/problems";
import { PROBLEM_SCENARIOS } from "@/data/problem-scenarios";
import { getProblemErdScenario } from "@/data/problem-erd";
import { ProblemExplanation } from "@/components/ProblemExplanation";
import { ProblemPractice } from "@/components/ProblemPractice";
import { SamplePassBadge } from "@/components/StudyProgress";
import { StudyQuote } from "@/components/StudyQuote";
import { problemExplanations } from "@/data/problem-explanations";
import { getLab } from "@/data/db-labs";
import { TEST_CASES } from "@/data/test-cases";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return problems.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const problem = getProblem(Number(id));
  if (!problem) return {};
  return {
    title: `${problem.id}. ${problem.title}`,
    description: `PostgreSQL solution and the SQL concepts needed for LeetCode ${problem.id}: ${problem.title}.`,
  };
}

export default async function ProblemPage({ params }: PageProps) {
  const { id } = await params;
  const problem = getProblem(Number(id));
  if (!problem) notFound();

  const lab = getLab(problem.id);
  const fixture = TEST_CASES.find((sample) => sample.id === problem.id);
  if (!fixture) throw new Error(`Missing sample for problem ${problem.id}`);
  const sample = { id: fixture.id, setup: fixture.setup, expected: fixture.expected, ordered: fixture.ordered };
  const explanation = problemExplanations[problem.id];
  if (!explanation) throw new Error(`Missing bilingual explanation for problem ${problem.id}`);
  const needed = concepts.filter((c) => c.problems.includes(problem.id));
  const index = problems.findIndex((p) => p.id === problem.id);
  const previous = problems[index - 1];
  const next = problems[index + 1];

  return (
    <article className="practice-detail">
      <p className="crumbs">
        <Link href="/problems">SQL 50 Practice</Link> / {problem.category}
      </p>
      <h1>
        {problem.id}. {problem.title}
      </h1>
      <p>
        <span className={`badge ${problem.difficulty}`}>{problem.difficulty}</span>
        <span className="muted">
          Problem {problem.position} of {problems.length} · {problem.category}
        </span>
        {" "}<SamplePassBadge id={problem.id} />
      </p>
      <p>
        <a href={leetcodeUrl(problem)} target="_blank" rel="noreferrer">
          Open this problem on LeetCode
        </a>
      </p>

      <StudyQuote position={problem.position - 1} />
      <ProblemExplanation {...explanation} />

      <h2>Concepts you need</h2>
      <ul className="pill-list">
        {needed.map((c) => (
          <li key={c.slug}>
            <Link href={`/concepts/${c.slug}`}>{c.title}</Link>
          </li>
        ))}
      </ul>

      <ProblemPractice
        key={problem.id}
        erdScenario={getProblemErdScenario(problem)}
        scenario={PROBLEM_SCENARIOS[problem.id]}
        lab={lab}
        sample={sample}
        solution={problem.postgresql}
      />

      <p>
        {previous && (
          <Link href={`/problems/${previous.id}`}>
            ← {previous.id} {previous.title}
          </Link>
        )}
      </p>
      <p>
        {next && (
          <Link href={`/problems/${next.id}`}>
            {next.id} {next.title} →
          </Link>
        )}
      </p>
    </article>
  );
}
