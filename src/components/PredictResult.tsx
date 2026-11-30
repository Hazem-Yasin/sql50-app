"use client";

import { useId, useState } from "react";
import type { ConceptPrediction } from "@/data/concept-predictions";

export function PredictResult({ prediction }: { prediction: ConceptPrediction }) {
  const id = useId();
  const [choice, setChoice] = useState<number>();
  const [checked, setChecked] = useState(false);
  const correct = choice === prediction.correct;

  return (
    <form className="prediction-panel" onSubmit={(event) => { event.preventDefault(); if (choice !== undefined) setChecked(true); }}>
      <fieldset>
        <legend>{prediction.prompt}</legend>
        {prediction.choices.map((text, index) => (
          <label key={text}>
            <input type="radio" name={id} checked={choice === index} onChange={() => { setChoice(index); setChecked(false); }} /> {text}
          </label>
        ))}
      </fieldset>
      <div className="course-actions">
        <button className="course-primary" type="submit" disabled={choice === undefined}>Check prediction</button>
        <a href="#visualization">{checked && correct ? "See it in the diagram" : "Skip to diagram"} ↓</a>
      </div>
      <div role="status">
        {checked && <p><strong>{correct ? "Correct." : "Not quite."}</strong> {correct ? prediction.explanation : prediction.hint}</p>}
      </div>
    </form>
  );
}