import type { Metadata } from "next";
import Link from "next/link";
import { dsaTopicFolders } from "@/data/dsa-curriculum";
import { dsaGroups } from "@/data/leetcode75";

export const metadata: Metadata = {
  title: "LeetCode 75",
  description: "The 75 problems of LeetCode's LeetCode 75 study plan, with the topics to study for each one.",
};

export default function AlgorithmsPage() {
  return (
    <>
      <p className="course-eyebrow">ALGORITHMS TRACK</p>
      <h1>LeetCode 75</h1>
      <p className="lead">
        Study the patterns first, then solve the 75 problems of LeetCode&apos;s LeetCode 75 plan. Every problem
        lists the topics to read before you start, and gives hints and complexity without full code.
      </p>
      <h2>Topics to study</h2>
      <div className="grid">
        {dsaTopicFolders.map((folder) => (
          <section key={folder.title} className="card">
            <h3>{folder.title}</h3>
            <ul>{folder.topics.map((topic) => <li key={topic.slug}><Link href={`/algorithms/topics/${topic.slug}`}>{topic.title}</Link></li>)}</ul>
          </section>
        ))}
      </div>
      <h2>The 75 problems</h2>
      {dsaGroups.map((group) => (
        <section key={group.slug} id={group.slug} className="practice-category">
          <h3>{group.name}</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Problem</th><th>Difficulty</th></tr></thead>
              <tbody>
                {group.problems.map((problem) => (
                  <tr key={problem.id}>
                    <td>{problem.id}</td>
                    <td><Link href={`/algorithms/${problem.id}`}>{problem.title}</Link></td>
                    <td><span className={`badge ${problem.difficulty}`}>{problem.difficulty}</span></td>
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
