"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent, ReactNode } from "react";
import { passScore, passStorageKey, passStorageValue, questions } from "./quiz";
import type { QuizQuestion } from "./quiz";
import styles from "./quiz.module.css";

const choiceLetters = ["A", "B", "C", "D"];

type Attempt = {
  answers: string[];
  score: number;
  unlockedForThisVisitOnly: boolean;
};

function subscribeToSavedPass(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === passStorageKey || event.key === null) onChange();
  }
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

function readSavedPass() {
  try {
    return window.localStorage.getItem(passStorageKey) === passStorageValue;
  } catch {
    return false;
  }
}

// SSR and the first hydration render show the same placeholder, never the studio.
function serverPassSnapshot() {
  return null;
}

function savePass() {
  try {
    window.localStorage.setItem(passStorageKey, passStorageValue);
    return true;
  } catch {
    return false;
  }
}

function ChoiceText({ question, index }: { question: QuizQuestion; index: number }) {
  const text = question.choices[index];
  return question.codeChoices ? <code>{text}</code> : text;
}

export default function CertificateQuiz({ children }: { children: ReactNode }) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const focusAfterAction = useRef(false);
  const savedPass = useSyncExternalStore(subscribeToSavedPass, readSavedPass, serverPassSnapshot);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const passed = attempt !== null && attempt.score >= passScore;

  useEffect(() => {
    if (focusAfterAction.current) {
      heading.current?.focus();
      focusAfterAction.current = false;
    }
  }, [attempt]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const answers = questions.map(({ id }) => String(formData.get(id) ?? ""));
    const score = questions.reduce(
      (total, question, index) => total + Number(answers[index] === choiceLetters[question.correct]),
      0,
    );

    focusAfterAction.current = true;
    setAttempt({ answers, score, unlockedForThisVisitOnly: score >= passScore && !savePass() });
  }

  function retry() {
    focusAfterAction.current = true;
    setAttempt(null);
  }

  if (savedPass === null) {
    return <p className="muted">Loading the SQL quiz… JavaScript must be enabled to unlock the studio.</p>;
  }

  if (savedPass || passed) {
    return (
      <>
        <section className={styles.quiz} aria-labelledby={`${id}-heading`}>
          <h2 id={`${id}-heading`} className={styles.heading} ref={heading} tabIndex={-1}>
            {passed ? `Quiz passed — ${attempt.score}/${questions.length}` : "SQL quiz already passed"}
          </h2>
          <p>The certificate studio is unlocked.</p>
          {attempt?.unlockedForThisVisitOnly && (
            <p className={styles.note}>Browser storage is unavailable. You can use the studio now, but you may need to pass again after leaving or reloading.</p>
          )}
          <details className={styles.review}>
            <summary>Review answers and explanations</summary>
            <ol className={styles.feedback}>
              {questions.map((question, index) => {
                const letter = choiceLetters[question.correct];
                const picked = passed ? attempt.answers[index] : undefined;
                return (
                  <li key={question.id}>
                    <p><strong>{question.topic}</strong> — {question.prompt}</p>
                    {question.sql && <pre><code>{question.sql}</code></pre>}
                    {picked && picked !== letter && <p>You chose {picked}. <ChoiceText question={question} index={choiceLetters.indexOf(picked)} /></p>}
                    <p><strong>{picked === letter ? "You got it right:" : "Correct answer:"}</strong> {letter}. <ChoiceText question={question} index={question.correct} /></p>
                    <p>{question.explanation}</p>
                  </li>
                );
              })}
            </ol>
          </details>
        </section>
        {children}
      </>
    );
  }

  return (
    <section className={styles.quiz} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className={styles.heading} ref={heading} tabIndex={-1}>
        {attempt ? `Not passed yet — ${attempt.score}/${questions.length}` : "SQL fundamentals quiz"}
      </h2>
      {attempt ? (
        <>
          <p>You need {passScore} correct answers to unlock the studio. Review these hints for the topics you missed, then try again.</p>
          <ul className={styles.feedback}>
            {questions.map((question, index) => attempt.answers[index] !== choiceLetters[question.correct] && (
              <li key={question.id}><strong>{index + 1}. {question.topic}:</strong> {question.hint}</li>
            ))}
          </ul>
          <button className={styles.button} type="button" onClick={retry}>Try again</button>
        </>
      ) : (
        <>
          <p>Answer all {questions.length} questions. You need at least {passScore} correct answers to unlock the studio.</p>
          <p className={styles.note}>The quiz is graded in your browser. Only a pass marker is saved; your answers and score are not stored.</p>
          <form className={styles.form} aria-labelledby={`${id}-heading`} onSubmit={submit}>
            {questions.map((question, index) => (
              <fieldset className={styles.question} key={question.id} aria-describedby={question.sql ? `${id}-${question.id}-sql` : undefined}>
                <legend>{index + 1}. {question.prompt}</legend>
                {question.sql && <pre id={`${id}-${question.id}-sql`}><code>{question.sql}</code></pre>}
                <div className={styles.choices}>
                  {question.choices.map((choice, choiceIndex) => (
                    <label className={styles.choice} key={choice}>
                      <input type="radio" name={question.id} value={choiceLetters[choiceIndex]} required />
                      <span className={styles.letter}>{choiceLetters[choiceIndex]}.</span>
                      <span><ChoiceText question={question} index={choiceIndex} /></span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <button className={styles.button} type="submit">Check my answers</button>
          </form>
        </>
      )}
    </section>
  );
}