import type { ReactNode } from "react";

interface LessonSection {
  id: string;
  title: string;
  content: ReactNode;
}

export function LessonSections({ sections }: { sections: LessonSection[] }) {
  return (
    <>
      <nav className="lesson-outline" aria-labelledby="lesson-outline-heading">
        <h2 id="lesson-outline-heading">On this page</h2>
        <ol>
          {sections.map(({ id, title }, index) => (
            <li key={id}><a href={`#${id}`}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{title}</a></li>
          ))}
        </ol>
      </nav>
      <div className="lesson-sections">
        {sections.map(({ id, title, content }, index) => (
          <section key={id} className="lesson-section" aria-labelledby={id}>
            <h2 id={id} tabIndex={-1}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{title}</h2>
            <div className="lesson-prose">{content}</div>
          </section>
        ))}
      </div>
    </>
  );
}