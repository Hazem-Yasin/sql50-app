const quotes = [
  "Everything feels hard until it starts to click.",
  "A wrong result is a clue. Pick one row and follow it.",
  "Start with what one row should mean. The query can come next.",
  "You don’t need the whole answer yet. You need the next step.",
  "A tiny example can untangle a big query.",
  "Write the rough version first. You can make it cleaner later.",
  "If you can explain the result, you’ve learned more than the syntax.",
  "Make one part work before you make all of it work.",
];

export function StudyQuote({ position = 0 }: { position?: number }) {
  return <blockquote className="study-quote">“{quotes[position % quotes.length]}”</blockquote>;
}
