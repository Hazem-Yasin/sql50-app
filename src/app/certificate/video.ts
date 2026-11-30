import type { ProblemTitle } from "./animation";
import { drawCertificate } from "./artwork";
import { duration, height, width } from "./motion";

interface VideoFormat {
  mimeType: string;
  extension: "mp4" | "webm";
}

export function videoFormat(): VideoFormat | null {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  const formats: VideoFormat[] = [
    { mimeType: "video/mp4;codecs=avc1.420034", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
  ];
  return formats.find(({ mimeType }) => MediaRecorder.isTypeSupported(mimeType)) ?? null;
}

export function recordCertificate(
  logo: HTMLImageElement,
  name: string,
  problems: readonly ProblemTitle[],
  format: VideoFormat,
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");
  drawCertificate(ctx, logo, name, problems, 0);
  const stream = canvas.captureStream(30);
  return new Promise<Blob>((resolve, reject) => {
    let frame = 0;
    let recorder: MediaRecorder;
    const chunks: Blob[] = [];
    const cleanup = () => {
      cancelAnimationFrame(frame);
      signal.removeEventListener("abort", abort);
      stream.getTracks().forEach((track) => track.stop());
    };
    const abort = () => {
      if (recorder.state !== "inactive") recorder.stop();
      cleanup();
      reject(signal.reason);
    };
    try {
      recorder = new MediaRecorder(stream, { mimeType: format.mimeType, videoBitsPerSecond: 5_000_000 });
      recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      recorder.onerror = () => { cleanup(); reject(new Error("Recording failed")); };
      recorder.onstop = () => {
        cleanup();
        if (chunks.length) resolve(new Blob(chunks, { type: recorder.mimeType }));
        else reject(new Error("Recording was empty"));
      };
      recorder.start();
    } catch (error) {
      cleanup();
      reject(error);
      return;
    }
    signal.addEventListener("abort", abort, { once: true });
    const start = performance.now();
    const paint = (now: number) => {
      const time = Math.min(duration, now - start);
      drawCertificate(ctx, logo, name, problems, time);
      if (time < duration) frame = requestAnimationFrame(paint);
      else if (recorder.state !== "inactive") recorder.stop();
    };
    frame = requestAnimationFrame(paint);
  });
}
