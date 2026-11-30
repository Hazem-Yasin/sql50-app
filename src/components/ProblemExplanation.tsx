"use client";

import { useState } from "react";

export function ProblemExplanation({ en, ar }: { en: string; ar: string }) {
  const [language, setLanguage] = useState<"en" | "ar">("en");

  return (
    <section aria-labelledby="problem-explanation-heading">
      <h2 id="problem-explanation-heading">What the problem is asking</h2>
      <div className="execution-views" role="group" aria-label="Explanation language">
        <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
        <button type="button" lang="ar-EG" aria-pressed={language === "ar"} onClick={() => setLanguage("ar")}>المصري</button>
      </div>
      <p className="problem-explanation" lang={language === "ar" ? "ar-EG" : "en"}
        dir={language === "ar" ? "rtl" : "ltr"}>{language === "ar" ? ar : en}</p>
    </section>
  );
}
