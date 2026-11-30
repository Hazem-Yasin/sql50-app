"""Build the editable, five-second SQL 50 animation (Blender 5.3)."""
import argparse
import math
from pathlib import Path
import sys

import bpy


def material(name, rgb, strength=1.0, metallic=None):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    if metallic is None:
        shader.inputs["Base Color"].default_value = (0, 0, 0, 1)
        shader.inputs["Emission Color"].default_value = (*rgb, 1)
        shader.inputs["Emission Strength"].default_value = strength
    else:
        shader.inputs["Base Color"].default_value = (*rgb, 1)
        shader.inputs["Metallic"].default_value = metallic
        shader.inputs["Roughness"].default_value = .27
    return mat


def stroke(name, points, mat, radius, closed=False, smooth=False):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 4
    if smooth:
        spline = curve.splines.new("BEZIER")
        spline.bezier_points.add(len(points) - 1)
        for point, position in zip(spline.bezier_points, points):
            point.co = position
            point.handle_left_type = point.handle_right_type = "AUTO"
    else:
        spline = curve.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for point, position in zip(spline.points, points):
            point.co = (*position, 1)
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj


def type_label(name, body, size, location, mat, font=None, parent=None, max_width=8.4):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.size = size
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    if font:
        curve.font = font
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = location
    curve.materials.append(mat)
    bpy.context.view_layer.update()
    if obj.dimensions.x > max_width:
        curve.size *= max_width / obj.dimensions.x
    return obj


def group(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj


def reveal(obj, first, last, location, rotation=0):
    x, y, z = location
    obj.location = (x, y - .35, z)
    obj.scale = (.001,) * 3
    obj.rotation_euler.y = rotation
    for prop in ("location", "scale", "rotation_euler"):
        obj.keyframe_insert(prop, frame=max(1, first - 1))
        obj.keyframe_insert(prop, frame=first)
    obj.location = location
    obj.scale = (1,) * 3
    obj.rotation_euler.y = 0
    for prop in ("location", "scale", "rotation_euler"):
        obj.keyframe_insert(prop, frame=last)


def rounded_badge(metal, dark, neon):
    badge = group("SQL badge | animated")
    points = [(0, .98), (.22, .9), (.4, .65), (.68, .2), (.91, -.18),
              (.94, -.46), (.75, -.64), (.49, -.65), (-.49, -.65),
              (-.75, -.64), (-.94, -.46), (-.91, -.18), (-.68, .2),
              (-.4, .65), (-.22, .9)]
    rim = stroke("Rounded metal rim", [(x, y, .06) for x, y in points], metal, .048, True, True)
    rim.parent = badge
    rim.data.resolution_u = 16
    disk = rim.copy()
    disk.data = rim.data.copy()
    bpy.context.collection.objects.link(disk)
    disk.name = "Inset badge face"
    disk.location.z = -.07
    disk.data.dimensions = "2D"
    disk.data.fill_mode = "BOTH"
    disk.data.bevel_depth = .02
    disk.data.extrude = .07
    disk.data.materials.clear()
    disk.data.materials.append(dark)
    outline = [(-.40, -.35), (-.57, -.28), (-.63, -.11), (-.57, .05), (-.32, .13),
               (-.21, .34), (0, .42), (.21, .34), (.32, .13), (.57, .05),
               (.63, -.11), (.57, -.28), (.40, -.35), (0, -.35)]
    cloud = stroke("Neon SQL cloud", [(x, y, .17) for x, y in outline], neon, .022, True, True)
    cloud.parent = badge
    type_label("SQL lettering", "SQL", .35, (0, -.105, .19), neon, parent=badge)
    reveal(badge, 1, 40, (0, 1.64, 0), math.radians(-55))


def make_scene(name, output):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.frame_start, scene.frame_end = 1, 150
    scene.view_settings.view_transform = "Standard"

    camera = bpy.data.objects.new("Certificate camera", bpy.data.cameras.new("Certificate camera"))
    bpy.context.collection.objects.link(camera)
    camera.location = (0, 0, 15)
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 10
    camera.data.passepartout_alpha = 1
    scene.camera = camera

    def plane(name, location, scale, mat):
        bpy.ops.mesh.primitive_plane_add(size=2, location=location)
        obj = bpy.context.object
        obj.name = name
        obj.scale = (*scale, 1)
        obj.data.materials.append(mat)
        return obj

    background = material("Midnight", (.003, .008, .021))
    grid = material("Slate grid", (.009, .019, .037))
    border = material("Frame", (.035, .073, .13))
    aqua = material("Cyan", (.07, .61, .92))
    white = material("Ice white", (.87, .93, .99))
    muted = material("Soft blue", (.35, .51, .66))
    metal = material("Brushed silver", (.68, .74, .86), metallic=.72)
    dark = material("Obsidian", (.016, .027, .046), metallic=.25)
    neon = material("Neon cloud", (.015, .58, 1), strength=1.9)
    plane("Backdrop", (0, 0, -.42), (5.1, 3.9), background)
    for x in range(-12, 13):
        plane("Vertical grid", (x * .4, 0, -.38), (.003, 3.8), grid)
    for y in range(-9, 10):
        plane("Horizontal grid", (0, y * .4, -.38), (5.1, .003), grid)
    for inset in (0, .09):
        w, h = 4.7 - inset, 3.44 - inset
        stroke("Frame line", [(-w, -h, -.31), (w, -h, -.31), (w, h, -.31), (-w, h, -.31)], border, .009, True)
    for sx in (-1, 1):
        for sy in (-1, 1):
            stroke("Corner accent", [(sx * 4.42, sy * 3.44, -.28), (sx * 4.7, sy * 3.44, -.28),
                                     (sx * 4.7, sy * 3.16, -.28)], aqua, .013)

    for label, pos, energy, size, color in (
        ("Cool key", (-2.2, 3.4, 5), 570, 5, (.66, .85, 1)),
        ("Silver fill", (2.8, -.5, 3.5), 390, 3, (.95, .98, 1)),
    ):
        light = bpy.data.lights.new(label, "AREA")
        light.energy, light.size, light.color = energy, size, color
        obj = bpy.data.objects.new(label, light)
        bpy.context.collection.objects.link(obj)
        obj.location = pos

    fonts = Path("C:/Windows/Fonts")
    ser_path = fonts / "georgia.ttf"
    bold_path = fonts / "georgiab.ttf"
    serif = bpy.data.fonts.load(str(ser_path)) if ser_path.is_file() else None
    bold = bpy.data.fonts.load(str(bold_path)) if bold_path.is_file() else serif
    rounded_badge(metal, dark, neon)
    type_label("Eyebrow", "S T U D Y   P L A N   M I L E S T O N E", .16, (0, 2.84, 0), aqua)
    title = group("Title | animated")
    type_label("Certificate title", "Certificate of Completion", .56, (0, 0, 0), white, serif, title)
    type_label("Presented to", "P R E S E N T E D   T O", .15, (0, -.58, 0), muted, parent=title)
    reveal(title, 23, 60, (0, .16, 0))
    recipient = group("Recipient | animated")
    type_label("Recipient", name, .76, (0, 0, 0), white, bold, recipient)
    rule = stroke("Title underline", [(-2.25, -.47, 0), (2.25, -.47, 0)], aqua, .008)
    rule.parent = recipient
    type_label("Milestone", "Completed the LeetCode SQL 50 study plan", .24, (0, -.92, 0), muted, parent=recipient)
    reveal(recipient, 39, 80, (0, -1.13, 0))
    type_label("Disclaimer", "PERSONAL ACHIEVEMENT  /  NOT A LEETCODE CREDENTIAL", .13, (0, -2.99, 0), muted)

    scene.frame_set(90)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                area.spaces.active.region_3d.view_perspective = "CAMERA"
                area.spaces.active.overlay.show_overlays = False
    video_settings(scene)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(output / "sql-50-achievement.blend"))
    return scene


def video_settings(scene):
    render = scene.render
    render.image_settings.media_type = "VIDEO"
    render.image_settings.file_format = "FFMPEG"
    render.ffmpeg.format = "MPEG4"
    render.ffmpeg.codec = "H264"
    render.ffmpeg.constant_rate_factor = "HIGH"
    render.filepath = "//sql-50-achievement"


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--name", default="Your Name")
    args.add_argument("--render", action="store_true", help="Render the complete MP4")
    args.add_argument("--poster", action="store_true", help="Render a still for review")
    args.add_argument("--output", type=Path, default=Path(__file__).resolve().parent / "output")
    options = args.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    output = options.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    name = " ".join(options.name.split()) or "Your Name"
    scene = make_scene(name, output)
    if options.render:
        bpy.ops.render.render(animation=True)
    if options.poster:
        scene.frame_set(90)
        scene.render.image_settings.media_type = "IMAGE"
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = str(output / "sql-50-achievement-preview.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
