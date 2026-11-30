# SQL 50 achievement animation

From the project directory, generate the editable Blender 5.3 scene with a display name:

```powershell
& "$env:LOCALAPPDATA\Microsoft\WindowsApps\blender-launcher.exe" -b --factory-startup --python-exit-code 1 -P .\blender\certificate.py -- --name "Your Name"
```

For a standalone Blender install, use `blender.exe` instead of the Store launcher. The script saves `blender/output/problems-reveal/sql-50-achievement.blend` by default, leaving the older files directly under `blender/output/` alone. Keep custom `--output` directories under `blender/output/` so generated files stay ignored by Git.

The cards read the exact titles from `src/data/problems.json` in `position` order, down each of the five columns of ten to match the browser animation. If the JSON is missing or out of date, run `npm run generate` from the project root before generating the scene.

The animation is 1200 × 900 at 30 fps (frames 1–330, 11 seconds). Use the timeline markers to jump between phases:

| Time | Phase |
| --- | --- |
| 0.90–3.10 s | All 50 titles hold on screen |
| 3.10–4.55 s | The cards collapse and draw illuminated trails along the badge's rim and cloud |
| 4.55–5.20 s | The solid badge fades in at center |
| 5.05–5.85 s | A diagonal shine sweeps across the badge |
| 5.90–7.05 s | The badge turns a full 360° on its Y axis |
| 7.05–8.80 s | The badge docks at the top, and the certificate text settles in |
| 8.80–11.00 s | The finished certificate holds |

The `.blend` opens at the finished certificate. Edit the **Recipient** text object, or use the named Outliner collections to find the problem cards, trail curves, badge and final text. The animation uses native transform, curve and material keyframes. The sweep and crossfade are in the **Badge | diagonal shine and reveal** shader group. Card paths and trails are sampled from the badge curves when the scene is generated; regenerate if you change the outline in the script.

Use **Render → Render Animation** in Blender, or add `--render` after `--` in the command above, to render the H.264 MP4. For PNGs instead, use `--poster` for the finished certificate or `--stills 61 120 136 152 165 188 330` to sample the phases without rendering the whole movie.

This scene uses editable geometry based on the supplied badge reference. The browser certificate uses the SVG redraw in `public/brand/sql-logo.svg`. Neither is an official LeetCode credential.
