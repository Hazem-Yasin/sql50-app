import type { Metadata } from "next";
import Link from "next/link";
import { categories, problems } from "@/data/problems";
import { slugify } from "@/lib/slugify";

export const metadata: Metadata = {
  title: "SQL 50 Practice",
  description: "The 50 problems of LeetCode's SQL 50 study plan, grouped like the plan.",
};

export default function ProblemsPage() {
  return (
    <>
      <p className="course-eyebrow">PRACTICE TRACK</p>
      <h1>SQL 50 Practice</h1>
      <p className="lead">
        Follow LeetCode&apos;s SQL 50 study plan. Read the task in English or Egyptian Arabic, then
        try it yourself before revealing the reference solution.
      </p>
      <nav className="course-actions practice-tools" aria-label="Practice tools">
        <Link className="course-secondary" href="/concepts">Learn the concepts</Link>
        <Link className="course-secondary" href="/verify">Verify sample solutions</Link>
        <Link className="course-secondary" href="/certificate">Certificate quiz</Link>
      </nav>
      <nav aria-label="SQL 50 categories">
        <ul className="pill-list">{categories.map((cat) => <li key={cat.name}><a href={`#${slugify(cat.name)}`}>{cat.name}</a></li>)}</ul>
      </nav>

      {categories.map((cat) => (
        <section key={cat.name} id={slugify(cat.name)} className="practice-category">
          <h2>{cat.name}</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Problem</th>
                  <th>Difficulty</th>
                </tr>
              </thead>
              <tbody>
                {problems
                  .filter((p) => p.category === cat.name)
                  .map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>
                        <Link href={`/problems/${p.id}`}>{p.title}</Link>
                      </td>
                      <td>
                        <span className={`badge ${p.difficulty}`}>{p.difficulty}</span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
