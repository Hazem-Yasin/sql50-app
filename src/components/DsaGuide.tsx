"use client";

import { useState } from "react";

interface Copy {
  goal: string;
  idea: string[];
  pitfalls: string[];
}

export function DsaGuide({ en, ar }: { en: Copy; ar: Copy }) {
  const [language, setLanguage] = useState<"en" | "ar">("en");
  const copy = language === "ar" ? ar : en;
  const labels = language === "ar"
    ? { goal: "المطلوب إيه", idea: "تلميحات للفكرة", mistakes: "أخطاء شائعة" }
    : { goal: "What it asks", idea: "Hints toward the idea", mistakes: "Common mistakes" };

  return (
    <div lang={language === "ar" ? "ar-EG" : "en"} dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="execution-views" role="group" aria-label="Explanation language" dir="ltr">
        <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
        <button type="button" lang="ar-EG" aria-pressed={language === "ar"} onClick={() => setLanguage("ar")}>المصري</button>
      </div>
      <section id="goal"><h2>{labels.goal}</h2><p>{copy.goal}</p></section>
      <section id="hints"><h2>{labels.idea}</h2><ol>{copy.idea.map((text) => <li key={text}>{text}</li>)}</ol></section>
      <section id="mistakes"><h2>{labels.mistakes}</h2><ul>{copy.pitfalls.map((text) => <li key={text}>{text}</li>)}</ul></section>
    </div>
  );
}
