"use client";

import { useMemo, useSyncExternalStore } from "react";

const storageKey = "sql-workbench.progress.v1";
const eventName = "sql-workbench-progress";
const empty = { lastLesson: null as string | null, reviewed: [] as string[], samplePassed: [] as string[] };
type Progress = typeof empty;
let session: string | null = null;

function snapshot() {
  if (session !== null) return session;
  try { return localStorage.getItem(storageKey) ?? ""; } catch { return ""; }
}

function parse(value: string): Progress {
  try {
    const data = JSON.parse(value);
    const strings = (input: unknown) => Array.isArray(input) ? [...new Set(input.filter((entry): entry is string => typeof entry === "string"))] : [];
    return {
      lastLesson: typeof data?.lastLesson === "string" ? data.lastLesson : null,
      reviewed: strings(data?.reviewed),
      samplePassed: strings(data?.samplePassed),
    };
  } catch { return empty; }
}

function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) notify();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(eventName, notify);
  };
}

export function useStudyProgress() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  return useMemo(() => parse(raw), [raw]);
}

function update(change: (state: Progress) => Progress) {
  const raw = snapshot();
  const next = JSON.stringify(change(parse(raw)));
  if (next === raw) return;
  try { localStorage.setItem(storageKey, next); session = null; } catch { session = next; }
  window.dispatchEvent(new Event(eventName));
}

export function rememberLesson(slug: string) {
  update((state) => ({ ...state, lastLesson: slug }));
}

export function toggleLessonReviewed(slug: string) {
  const path = `/concepts/${slug}`;
  update((state) => ({ ...state, reviewed: state.reviewed.includes(path) ? state.reviewed.filter((item) => item !== path) : [...state.reviewed, path] }));
}

export function recordSamplePass(id: number) {
  const path = `/problems/${id}`;
  update((state) => state.samplePassed.includes(path) ? state : { ...state, samplePassed: [...state.samplePassed, path] });
}