"use client";

import { useEffect, useRef, useState } from "react";
import type { ProblemTitle } from "./animation";
import { drawCertificate } from "./artwork";
import { duration, height, width } from "./motion";
import { recordCertificate, videoFormat } from "./video";
import styles from "./certificate.module.css";

const logoPath = "/brand/sql-logo.svg";

function download(blob: Blob, file: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export default function CertificateStudio({ problems }: { problems: readonly ProblemTitle[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const animation = useRef(0);
  const recording = useRef<AbortController | null>(null);
  const [name, setName] = useState("");
  const [logo, setLogo] = useState<HTMLImageElement>();
  const [format, setFormat] = useState<ReturnType<typeof videoFormat>>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const personalized = name.trim().replace(/\s+/g, " ");
  const displayName = personalized || "Your Name";

  useEffect(() => {
    const image = new Image();
    image.onload = () => setLogo(image);
    image.onerror = () => setStatus("The badge could not load. Refresh to try again.");
    image.src = logoPath;
    return () => {
      image.onload = null;
      image.onerror = null;
      cancelAnimationFrame(animation.current);
      recording.current?.abort();
    };
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setFormat(videoFormat()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    cancelAnimationFrame(animation.current);
    const ctx = canvas.current?.getContext("2d");
    if (ctx && logo) drawCertificate(ctx, logo, displayName, problems);
  }, [logo, displayName, problems]);

  function replay() {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !logo) return;
    cancelAnimationFrame(animation.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawCertificate(ctx, logo, displayName, problems);
      setStatus("Animation preview is disabled by your reduced-motion preference.");
      return;
    }
    setStatus("");
    const start = performance.now();
    const frame = (now: number) => {
      const time = Math.min(duration, now - start);
      drawCertificate(ctx, logo, displayName, problems, time);
      if (time < duration) animation.current = requestAnimationFrame(frame);
    };
    animation.current = requestAnimationFrame(frame);
  }

  function saveImage() {
    const preview = canvas.current;
    const ctx = preview?.getContext("2d");
    if (!preview || !ctx || !logo || !personalized) return;
    cancelAnimationFrame(animation.current);
    drawCertificate(ctx, logo, personalized, problems);
    preview.toBlob((blob) => {
      if (blob) {
        download(blob, "sql-50-certificate.png");
        setStatus("PNG certificate downloaded.");
      } else {
        setStatus("The image could not be exported. Try again.");
      }
    }, "image/png");
  }

  async function saveVideo() {
    if (!logo || !personalized || !format || recording.current) return;
    const controller = new AbortController();
    recording.current = controller;
    setBusy(true);
    setStatus(`Recording the ${duration / 1000}-second clip. Keep this tab open.`);
    try {
      const blob = await recordCertificate(logo, personalized, problems, format, controller.signal);
      if (controller.signal.aborted) return;
      download(blob, `sql-50-achievement.${format.extension}`);
      setStatus(`${format.extension.toUpperCase()} clip downloaded.`);
    } catch {
      if (!controller.signal.aborted) setStatus("Video export failed. Try another browser or download the PNG.");
    } finally {
      recording.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <div className={styles.studio}>
      <section className={styles.controls} aria-label="Certificate controls">
        <label htmlFor="certificate-name">Name on the certificate</label>
        <input id="certificate-name" value={name} onChange={(event) => setName(event.target.value)}
          placeholder="Your full name" autoComplete="name" maxLength={80} dir="auto" disabled={busy} />
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={saveImage} disabled={!logo || !personalized || busy}>
            Download PNG
          </button>
          <button type="button" onClick={saveVideo} disabled={!logo || !personalized || !format || busy}>
            {busy ? "Recording…" : `Download video${format ? ` (${format.extension.toUpperCase()})` : ""}`}
          </button>
          <button type="button" onClick={replay} disabled={!logo || busy}>Replay animation</button>
        </div>
        <p className={styles.note}>Your name stays in your browser. This is a personal milestone, not a verified LeetCode credential.</p>
        {format === null && <p className={styles.status}>Video export is unavailable in this browser.</p>}
        {format?.extension === "webm" && <p className={styles.status}>This browser exports WebM. Convert it to MP4 before uploading to LinkedIn.</p>}
        <p className={styles.status} role="status">{status}</p>
      </section>
      <canvas ref={canvas} width={width} height={height} className={styles.preview} role="img"
        aria-label={`SQL 50 certificate preview for ${displayName}`} />
    </div>
  );
}
