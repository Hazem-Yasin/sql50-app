import { clamp, ease, mix } from "./motion";

export interface ProblemTitle {
  id: number;
  title: string;
}

// These paths match the outer rim and cloud in public/brand/sql-logo.svg.
const rim = "M80 8 C93 8 101 16 109 28 L145 86 C160 110 146 134 122 134 L38 134 C14 134 0 110 15 86 L51 28 C59 16 67 8 80 8 Z";
const cloud = "M55 109 C42 109 32 99 32 87 C32 75 41 66 54 65 C56 51 66 41 80 41 C94 41 104 51 106 65 C119 66 128 75 128 87 C128 99 118 109 105 109 Z";
const svgWidth = 160;
const center = 600;
const badgeY = 428;
const assembledWidth = 408;
const font = '600 14px "Segoe UI", system-ui, sans-serif';
const W = 211;
const H = 48;
const PACK = 400;

let geometry: { rim: Path2D; cloud: Path2D; edge: DOMPoint[]; inside: DOMPoint[] } | undefined;
function sample(path: string, count: number) {
  // SVG's geometry API gives equal-distance points, including on the Bézier curves.
  const element = document.createElementNS("http://www.w3.org/2000/svg", "path");
  element.setAttribute("d", path);
  const length = element.getTotalLength();
  return Array.from({ length: count }, (_, index) => element.getPointAtLength(index * length / count));
}

function badgeGeometry() {
  return geometry ??= { rim: new Path2D(rim), cloud: new Path2D(cloud), edge: sample(rim, 30), inside: sample(cloud, 20) };
}

const cardLayouts = new WeakMap<readonly ProblemTitle[], { font: string; lines: string[] }[]>();
function cards(ctx: CanvasRenderingContext2D, problems: readonly ProblemTitle[]) {
  const cached = cardLayouts.get(problems);
  if (cached) return cached;
  const layouts = problems.map(({ title }) => {
    for (let size = 14; size >= 11; size--) {
      ctx.font = font.replace("14px", `${size}px`);
      const words = title.split(" ");
      const lines: string[] = [];
      let line = "";
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(next).width > W - 62) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      lines.push(line);
      if (lines.length <= 3) return { font: ctx.font, lines };
    }
    return { font: ctx.font, lines: [title] };
  });
  cardLayouts.set(problems, layouts);
  return layouts;
}

export function drawProblemAssembly(ctx: CanvasRenderingContext2D, problems: readonly ProblemTitle[], time: number) {
  if (time >= 5200) return;
  const { rim: edgePath, cloud: cloudPath, edge, inside } = badgeGeometry();
  const layouts = cards(ctx, problems);
  const formation = ease(time, 4100, 4640) * (1 - ease(time, 4660, 5200));
  if (formation > 0) {
    ctx.save();
    ctx.translate(center - assembledWidth / 2, badgeY - assembledWidth * .45);
    ctx.scale(assembledWidth / svgWidth, assembledWidth / svgWidth);
    ctx.lineWidth = 1.25;
    ctx.globalAlpha = formation * .7;
    ctx.strokeStyle = "#b3e7ff";
    ctx.shadowColor = "#4adfff";
    ctx.shadowBlur = 11;
    ctx.stroke(edgePath);
    ctx.strokeStyle = "#41e6ff";
    ctx.stroke(cloudPath);
    ctx.restore();
  }

  problems.forEach(({ id }, index) => {
    const col = Math.floor(index / 10);
    const row = index % 10;
    const appear = ease(time, 100 + row * 44 + col * 58, 460 + row * 44 + col * 58);
    const lag = (row * 31 + col * 29) % PACK;
    const move = ease(time, 3080 + lag, 4220 + lag);
    const shape = ease(time, 3360 + lag, 4130 + lag);
    const alpha = appear * (1 - ease(time, 4650, 5180));
    if (alpha <= 0) return;
    const point = index < 30 ? edge[index] : inside[index - 30];
    const x = mix(158 + col * 221, center + (point.x - 80) * assembledWidth / 160, move);
    const y = mix(230 + row * 51 + (1 - appear) * 14, badgeY + (point.y - 72) * assembledWidth / 160, move);
    const w = mix(W, 8.5, shape);
    const h = mix(H, 8.5, shape);
    const color = index < 30 ? "#b3e7ff" : "#41e6ff";

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, mix(6, 4.25, shape));
    ctx.fillStyle = "#10243a";
    ctx.fill();
    ctx.strokeStyle = "#3c607b";
    ctx.stroke();
    if (shape > .45) {
      ctx.globalAlpha = alpha * clamp((shape - .45) / .55);
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = alpha * (1 - ease(shape, .02, .29));
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = '600 11px Consolas, monospace';
    ctx.fillStyle = "#78deef";
    ctx.fillText(`#${id}`, -W / 2 + 9, 0);
    ctx.font = layouts[index].font;
    ctx.fillStyle = "#eff6ff";
    const { lines } = layouts[index];
    lines.forEach((line, i) => ctx.fillText(line, -W / 2 + 49, (i - (lines.length - 1) / 2) * 14, W - 59));
    ctx.restore();
  });
}
