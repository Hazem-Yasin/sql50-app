import { ease, mix, width } from "./motion";

let shineLayer: HTMLCanvasElement | undefined;

function drawShine(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, size: number, time: number) {
  if (time <= 5000 || time >= 5880) return;
  if (!shineLayer) {
    shineLayer = document.createElement("canvas");
    shineLayer.width = 480;
    shineLayer.height = 432;
  }
  const layer = shineLayer.getContext("2d");
  if (!layer) return;
  const w = shineLayer.width;
  const h = shineLayer.height;
  const x = mix(-140, w + 190, ease(time, 5000, 5880));
  const sweep = layer.createLinearGradient(x - 75, 0, x + 100, 95);
  sweep.addColorStop(0, "#7feeff00");
  sweep.addColorStop(.40, "#7feeff22");
  sweep.addColorStop(.52, "#e4fbffe8");
  sweep.addColorStop(.62, "#d6f8ff4d");
  sweep.addColorStop(1, "#7feeff00");
  layer.clearRect(0, 0, w, h);
  layer.globalCompositeOperation = "source-over";
  layer.drawImage(logo, 0, 0, w, h);
  layer.globalCompositeOperation = "source-in";
  layer.fillStyle = sweep;
  layer.fillRect(0, 0, w, h);
  ctx.drawImage(shineLayer, -size / 2, -size * .45, size, size * .9);
}

export function drawBadge(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, time: number) {
  const solid = ease(time, 4500, 5030);
  if (solid <= 0) return;
  const settle = ease(time, 6960, 8030);
  const size = mix(408, 238, settle);
  const angle = Math.PI * 2 * ease(time, 5880, 7060);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const faceWidth = Math.max(.018, Math.abs(cos));
  const edge = Math.abs(sin);
  const x = -size / 2;
  const y = -size * .45;

  ctx.save();
  ctx.translate(width / 2, mix(428, 252, settle));
  ctx.globalAlpha = solid;
  const pulse = ease(time, 4940, 5310) * (1 - ease(time, 5310, 5900));
  ctx.shadowColor = "#34d8ff80";
  ctx.shadowBlur = 40 + pulse * 48;
  if (edge > .01) {
    const thickness = edge * (18 - 9 * faceWidth);
    // Stack a few offset silhouettes so the edge stays visible at 90° and 270°.
    ctx.save();
    ctx.scale(faceWidth, 1);
    ctx.filter = "brightness(.65)";
    for (let slice = 4; slice >= 1; slice--) {
      ctx.drawImage(logo, x - sin * thickness * slice / (4 * faceWidth), y, size, size * .9);
    }
    ctx.restore();
  }
  ctx.scale(faceWidth, 1);
  if (cos < 0) ctx.filter = "brightness(.75)";
  ctx.drawImage(logo, x, y, size, size * .9);
  ctx.filter = "none";
  ctx.shadowBlur = 0;
  drawShine(ctx, logo, size, time);
  ctx.restore();
}
