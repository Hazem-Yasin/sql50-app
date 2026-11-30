"use client";

import { useRef, useState, type ReactNode } from "react";

export function LessonSteps({ steps }: { steps: { title: string; content: ReactNode }[] }) {
  const [current, setCurrent] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  function goTo(index: number) {
    setCurrent(index);
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }

  return (
    <section className="lesson-console" aria-label="Lesson walkthrough">
      <div className="lesson-console-bar">
        <strong>Lesson steps</strong>
        <span>STEP {current + 1} / {steps.length}</span>
      </div>
      <ol className="lesson-step-list">
        {steps.map(({ title }, index) => (
          <li key={title}><button type="button" aria-current={index === current ? "step" : undefined}
            aria-controls="lesson-step-content" onClick={() => goTo(index)}><span>{index + 1}</span> {title}</button></li>
        ))}
      </ol>
      <div id="lesson-step-content" className="lesson-stage" ref={stage} tabIndex={-1}>
        <h2 aria-live="polite">{steps[current].title}</h2>
        {steps[current].content}
      </div>
      <div className="lesson-step-controls">
        <button type="button" className="course-secondary" disabled={current === 0} onClick={() => goTo(current - 1)}>← Previous step</button>
        {current < steps.length - 1
          ? <button type="button" className="course-primary" onClick={() => goTo(current + 1)}>Next: {steps[current + 1].title} →</button>
          : <button type="button" className="course-primary" onClick={() => goTo(0)}>Review from step 1 ↺</button>}
      </div>
    </section>
  );
}