import Link from "next/link";
import { courseFolders, courseLessons } from "@/data/curriculum";
import { slugify } from "@/lib/slugify";
import { StudyQuote } from "./StudyQuote";
import { ContinueLearning } from "./StudyProgress";

const lessonLinks = courseLessons.map(({ slug, title }) => ({ slug, title }));

export function CourseOverview() {
  return (
    <div className="course-overview">
      <section className="course-hero">
        <p className="course-eyebrow">● SQL LEARNING WORKSPACE</p>
        <h1>Learn SQL, step by step.</h1>
        <p>Start with a table and a few rows. Build up to joins, analytical queries, and the database concepts you&apos;ll use outside a coding challenge.</p>
        <div className="course-actions">
          <ContinueLearning lessons={lessonLinks} />
          <Link className="course-secondary" href="/problems">Explore SQL 50</Link>
        </div>
        <ul className="course-stats" aria-label="Course at a glance">
          <li><strong>{courseLessons.length}</strong> lessons</li>
          <li><strong>{courseFolders.length}</strong> folders</li>
          <li><strong>PostgreSQL</strong> examples</li>
        </ul>
      </section>

      <section aria-labelledby="curriculum-heading">
        <h2 id="curriculum-heading">Course curriculum</h2>
        <p className="muted">Pick a folder or follow the lessons in order. No account needed.</p>
        <div className="course-module-grid">
          {courseFolders.map((folder, index) => (
            <section key={folder.title} id={slugify(folder.title)} className="course-module">
              <p className="course-eyebrow">MODULE {String(index + 1).padStart(2, "0")} · {folder.lessons.length} LESSONS</p>
              <h3>{folder.title}</h3>
              <p>{folder.description}</p>
              <Link href={`/concepts/${folder.lessons[0].slug}`}>Open {folder.title} →</Link>
            </section>
          ))}
        </div>
      </section>

      <StudyQuote />
      <section className="course-practice-card" aria-labelledby="practice-track-heading">
        <p className="course-eyebrow">SEPARATE PRACTICE TRACK</p>
        <h2 id="practice-track-heading">Put it to work with SQL 50</h2>
        <p>Try 50 LeetCode tasks with English and Egyptian Arabic explanations, sample databases, and reference solutions you can reveal when ready.</p>
        <Link href="/problems">Open the SQL 50 track →</Link>
      </section>
    </div>
  );
}