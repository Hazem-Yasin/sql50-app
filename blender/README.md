# SQL 50 achievement animation

From the project directory, generate the editable Blender scene with a display name:

```powershell
& "$env:LOCALAPPDATA\Microsoft\WindowsApps\blender-launcher.exe" -b --python-exit-code 1 -P .\blender\certificate.py -- --name "Your Name"
```

For a standalone Blender install, use `blender.exe` instead of the Store launcher. The script saves `blender/output/sql-50-achievement.blend`. Open it and edit the **Recipient** text object if needed, then use **Render → Render Animation** for the five-second H.264 MP4. Pass `--render` after `--` to render from the command line instead. The frame size is 1200 × 900.

This scene uses editable geometry based on the supplied badge reference. The browser certificate uses the SVG redraw in `public/brand/sql-logo.svg`. Neither is an official LeetCode credential.
