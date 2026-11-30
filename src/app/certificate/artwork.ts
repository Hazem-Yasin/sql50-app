import { drawProblemAssembly, type ProblemTitle } from "./animation";
import { drawBadge } from "./badge";
import { duration, ease, height, width } from "./motion";

const center = width / 2;
const mono = 'ui-monospace, Consolas, monospace';
const serif = 'Georgia, "Times New Roman", serif';

export function drawCertificate(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement,
  name: string,
  problems: readonly ProblemTitle[],
  time = duration,
) {
  const background = ctx.createRadialGradient(center, 265, 10, center, 410, 740);
  background.addColorStop(0, "#112b41");
  background.addColorStop(0.6, "#09182a");
  background.addColorStop(1, "#050b16");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.strokeStyle = "#93c5fd12";
  ctx.beginPath();
  for (let x = 0; x < width; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
  for (let y = 0; y < height; y += 40) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
  ctx.stroke();
  ctx.strokeStyle = "#42627c";
  ctx.strokeRect(35, 35, width - 70, height - 70);
  ctx.strokeStyle = "#253d58";
  ctx.strokeRect(47, 47, width - 94, height - 94);
  ctx.strokeStyle = "#57e5ff";
  ctx.lineWidth = 3;
  for (const x of [35, width - 35]) {
    for (const y of [35, height - 35]) {
      ctx.beginPath();
      ctx.moveTo(x, y + (y < height / 2 ? 32 : -32));
      ctx.lineTo(x, y);
      ctx.lineTo(x + (x < center ? 32 : -32), y);
      ctx.stroke();
    }
  }
  ctx.restore();

  const label = (text: string, y: number, font: string, color: string, space = "0px") => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.letterSpacing = space;
    ctx.fillText(text, center, y, width - 152);
    ctx.letterSpacing = "0px";
  };

  const intro = ease(time, 0, 440) * (1 - ease(time, 3210, 3990));
  if (intro > 0) {
    ctx.save();
    ctx.globalAlpha = intro;
    label("THE LEETCODE STUDY PLAN", 105, `600 16px ${mono}`, "#83d8ef", "3px");
    label("SQL 50", 151, `bold 52px ${serif}`, "#f2f8ff");
    label("50 PROBLEMS  /  ONE MILESTONE", 793, `600 16px ${mono}`, "#9aafc5", "2px");
    ctx.restore();
  }
  drawProblemAssembly(ctx, problems, time);
  drawBadge(ctx, logo, time);
  if (time < 7150) return;

  const title = ease(time, 7150, 8020);
  ctx.save();
  ctx.globalAlpha = title;
  ctx.translate(0, (1 - title) * 16);
  label("S T U D Y   P L A N   M I L E S T O N E", 113, `600 18px ${mono}`, "#83d8ef");
  label("Certificate of Completion", 429, `62px ${serif}`, "#f2f8ff");
  label("PRESENTED TO", 508, `600 17px ${mono}`, "#a1b7ce", "3px");
  ctx.restore();

  const reveal = ease(time, 7670, 8660);
  ctx.save();
  ctx.globalAlpha = reveal;
  ctx.translate(0, (1 - reveal) * 20);
  let sizeName = 74;
  ctx.font = `bold ${sizeName}px ${serif}`;
  while (ctx.measureText(name).width > 990 && sizeName > 26) {
    ctx.font = `bold ${--sizeName}px ${serif}`;
  }
  label(name, 586, `bold ${sizeName}px ${serif}`, "#f6fbff");
  const line = ctx.createLinearGradient(324, 0, 876, 0);
  line.addColorStop(0, "#54eaff00");
  line.addColorStop(0.5, "#54eaff");
  line.addColorStop(1, "#54eaff00");
  ctx.fillStyle = line;
  ctx.fillRect(324, 643, 552, 2);
  label("Completed the LeetCode SQL 50 study plan", 696, '500 30px "Segoe UI", sans-serif', "#bdd2e6");
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = reveal;
  label("PERSONAL ACHIEVEMENT  /  NOT A LEETCODE CREDENTIAL", 808, `500 15px ${mono}`, "#9aafc5", "1px");
  ctx.restore();
}
