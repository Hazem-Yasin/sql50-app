"""Build the editable, eleven-second SQL 50 reveal (Blender 5.3)."""
import argparse
from bisect import bisect_right
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from mathutils.geometry import interpolate_bezier


HERE = Path(__file__).resolve().parent
FPS = 30
DURATION = 11
GRID_READY, COLLAPSE, SOLID = .9, 3.1, 4.55
SOLID_READY = 5.2
SHINE_START, SHINE_END = 5.05, 5.85
FLIP_START, FLIP_END = 5.9, 7.05
BADGE_TOP, FINAL_HOLD = 7.95, 8.8
CENTER_SCALE = 1.75


def at(seconds):
    return 1 + math.floor(seconds * FPS + .5)


def load_problems():
    source = HERE.parent / "src" / "data" / "problems.json"
    if not source.is_file():
        raise FileNotFoundError(f"{source} is missing; run npm run generate from the project root.")
    problems = sorted(json.loads(source.read_text(encoding="utf-8"))["problems"], key=lambda p: p["position"])
    if [p["position"] for p in problems] != list(range(1, 51)) or any(
        not isinstance(p["title"], str) or not p["title"].strip() for p in problems
    ):
        raise ValueError(f"Expected 50 titled problems with positions 1–50 in {source}")
    return problems


def material(name, rgb, strength=1.0, metallic=None):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    if metallic is None:
        shader.inputs["Base Color"].default_value = (0, 0, 0, 1)
        shader.inputs["Specular IOR Level"].default_value = 0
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


def type_label(name, body, size, location, mat, font=None, parent=None, max_width=8.4, wrap_width=None):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.size = size
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    if font:
        curve.font = font
    if wrap_width is not None:
        curve.text_boxes[0].width = wrap_width
        curve.space_line = .90
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = location
    curve.materials.append(mat)
    if wrap_width is None:
        bpy.context.view_layer.update()
        if obj.dimensions.x > max_width:
            curve.size *= max_width / obj.dimensions.x
    return obj


def group(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj


def key(owner, prop, value, time):
    setattr(owner, prop, value)
    owner.keyframe_insert(data_path=prop, frame=at(time))


def pose(obj, time, location, scale, angle=0):
    key(obj, "location", location, time)
    key(obj, "scale", (scale,) * 3, time)
    key(obj, "rotation_euler", (0, 0, angle), time)


def reveal(obj, first, last, location):
    x, y, z = location
    pose(obj, first, (x, y - .22, z), 0)
    pose(obj, last, location, 1)


def use_collection(name):
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    layer = bpy.context.view_layer
    layer.active_layer_collection = layer.layer_collection.children[name]


def shine_controls(badge):
    """One local-space band and opacity curve shared by the badge materials."""
    tree = bpy.data.node_groups.new("Badge | diagonal shine and reveal", "ShaderNodeTree")
    for name in ("Sweep", "Opacity"):
        tree.interface.new_socket(name=name, in_out="OUTPUT", socket_type="NodeSocketFloat")
    nodes, links = tree.nodes, tree.links
    coordinates = nodes.new("ShaderNodeTexCoord")
    coordinates.object = badge
    axis = nodes.new("ShaderNodeVectorMath")
    axis.operation = "DOT_PRODUCT"
    axis.inputs[1].default_value = (1, -.36, 0)
    links.new(coordinates.outputs["Object"], axis.inputs[0])
    distance = nodes.new("ShaderNodeMath")
    distance.operation = "SUBTRACT"
    links.new(axis.outputs["Value"], distance.inputs[0])
    sweep = nodes.new("ShaderNodeValue")
    sweep.label = "Diagonal band position"
    key(sweep.outputs[0], "default_value", -1.43, SHINE_START)
    key(sweep.outputs[0], "default_value", 1.43, SHINE_END)
    links.new(sweep.outputs[0], distance.inputs[1])
    absolute = nodes.new("ShaderNodeMath")
    absolute.operation = "ABSOLUTE"
    links.new(distance.outputs[0], absolute.inputs[0])
    band = nodes.new("ShaderNodeMapRange")
    band.interpolation_type = "SMOOTHERSTEP"
    band.inputs["From Max"].default_value = .23
    band.inputs["To Min"].default_value = .25
    band.inputs["To Max"].default_value = 0
    links.new(absolute.outputs[0], band.inputs["Value"])
    opacity = nodes.new("ShaderNodeValue")
    opacity.label = "Solid badge reveal"
    key(opacity.outputs[0], "default_value", 0, SOLID)
    key(opacity.outputs[0], "default_value", 1, SOLID_READY)
    out = nodes.new("NodeGroupOutput")
    links.new(band.outputs[0], out.inputs["Sweep"])
    links.new(opacity.outputs[0], out.inputs["Opacity"])
    for node, xy in zip((coordinates, axis, sweep, distance, absolute, band, opacity, out),
                        ((0, 320), (210, 320), (210, 0), (410, 320), (600, 320),
                         (810, 320), (810, 0), (1020, 320))):
        node.location = xy
    return tree


def finish_badge_material(mat, controls, glint):
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get("Principled BSDF")
    output = nodes.get("Material Output")
    fx = nodes.new("ShaderNodeGroup")
    fx.node_tree = controls
    fx.location = (-650, 320)
    tint = nodes.new("ShaderNodeMixRGB")
    tint.inputs[1].default_value = shader.inputs["Emission Color"].default_value
    tint.inputs[2].default_value = (.78, .92, 1, 1)
    tint.location = (-410, 320)
    links.new(fx.outputs["Sweep"], tint.inputs[0])
    links.new(tint.outputs[0], shader.inputs["Emission Color"])
    energy = nodes.new("ShaderNodeMath")
    energy.operation = "MULTIPLY_ADD"
    energy.inputs[1].default_value = glint
    energy.inputs[2].default_value = shader.inputs["Emission Strength"].default_value
    energy.location = (-410, 80)
    links.new(fx.outputs["Sweep"], energy.inputs[0])
    links.new(energy.outputs[0], shader.inputs["Emission Strength"])
    transparent = nodes.new("ShaderNodeBsdfTransparent")
    transparent.location = (0, 440)
    mix = nodes.new("ShaderNodeMixShader")
    mix.location = (330, 320)
    output.location = (550, 320)
    links.new(fx.outputs["Opacity"], mix.inputs[0])
    links.new(transparent.outputs[0], mix.inputs[1])
    links.new(shader.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])


def rounded_badge(metal, dark, neon):
    badge = group("SQL badge | animated")
    points = [(0, .98), (.22, .9), (.4, .65), (.68, .2), (.91, -.18),
              (.94, -.46), (.75, -.64), (.49, -.65), (-.49, -.65),
              (-.75, -.64), (-.94, -.46), (-.91, -.18), (-.68, .2),
              (-.4, .65), (-.22, .9)]
    rim = stroke("Rounded metal rim", [(x, y, .06) for x, y in points], metal, .048, True, True)
    rim.parent = badge
    rim.data.resolution_u = 16
    disk = stroke("Inset badge face", [(x, y, 0) for x, y in points], dark, .02, True, True)
    disk.parent = badge
    disk.location.z = -.025
    disk.data.dimensions = "2D"
    disk.data.fill_mode = "BOTH"
    disk.data.extrude = .07
    disk.data.resolution_u = rim.data.resolution_u
    outline = [(-.40, -.35), (-.57, -.28), (-.63, -.11), (-.57, .05), (-.32, .13),
               (-.21, .34), (0, .42), (.21, .34), (.32, .13), (.57, .05),
               (.63, -.11), (.57, -.28), (.40, -.35), (0, -.35)]
    cloud = stroke("Neon SQL cloud", [(x, y, .105) for x, y in outline], neon, .022, True, True)
    cloud.parent = badge
    cloud.data.resolution_u = 16
    type_label("SQL lettering", "SQL", .35, (0, -.105, .13), neon, parent=badge)

    controls = shine_controls(badge)
    for mat, glint in ((metal, 17), (dark, 3.4), (neon, 9)):
        finish_badge_material(mat, controls, glint)
    origin = (0, 0, 0)
    pose(badge, SOLID, origin, CENTER_SCALE)
    pose(badge, FLIP_END, origin, CENTER_SCALE)
    pose(badge, BADGE_TOP, (0, 1.64, 0), 1)
    key(badge, "rotation_euler", (0, 0, 0), FLIP_START)
    for time in (FLIP_END, BADGE_TOP):
        key(badge, "rotation_euler", (0, math.tau, 0), time)
    return rim, cloud


def sampled_loop(obj):
    """Sample the actual badge Beziers and advance at constant arc length."""
    bezier = obj.data.splines[0].bezier_points
    points = []
    for index, a in enumerate(bezier):
        b = bezier[(index + 1) % len(bezier)]
        points.extend(interpolate_bezier(a.co, a.handle_right, b.handle_left, b.co, 25)[:-1])
    points.append(points[0])
    lengths = [0.0]
    for a, b in zip(points, points[1:]):
        lengths.append(lengths[-1] + (b - a).length)

    def sample(fraction):
        distance = (fraction % 1) * lengths[-1]
        index = min(bisect_right(lengths, distance) - 1, len(points) - 2)
        blend = (distance - lengths[index]) / (lengths[index + 1] - lengths[index])
        point = points[index].lerp(points[index + 1], blend) * CENTER_SCALE
        return (point.x, point.y, point.z + .14)

    return sample


def card_mesh(edge, face):
    def rectangle(w, h, radius):
        points = []
        for index, (x, y) in enumerate(((w, h), (-w, h), (-w, -h), (w, -h))):
            for step in range(5):
                angle = (index + step / 4) * math.pi / 2
                points.append((x + radius * math.cos(angle), y + radius * math.sin(angle), 0))
        return points

    outer = rectangle(.835, .203, .057)
    inner = rectangle(.835, .203, .044)
    n = len(outer)
    ring = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    mesh = bpy.data.meshes.new("Rounded problem card | shared mesh")
    mesh.from_pydata(outer + inner, [], ring + [tuple(range(n, 2 * n))])
    mesh.materials.append(edge)
    mesh.materials.append(face)
    mesh.polygons[-1].material_index = 1
    return mesh


def trace_cards(cards, walks):
    # Pair grid locations and contour slots by proximity instead of sending adjacent
    # titles across one another in order. Title order on the grid is unaffected.
    slots = [(sample, i / count, i, count, mat)
             for sample, count, mat in walks for i in range(count)]
    distances = sorted(((position - Vector(sample(u))).length_squared, i, j)
                       for i, (_, position) in enumerate(cards)
                       for j, (sample, u, _, _, _) in enumerate(slots))
    used_cards, used_slots = set(), set()
    for _, i, j in distances:
        if i in used_cards or j in used_slots:
            continue
        used_cards.add(i)
        used_slots.add(j)
        card, position = cards[i]
        sample, end, index, count, mat = slots[j]
        delay = index / count
        start = end - 1.9 / count
        gather = 3.70 + .20 * delay
        finish = 4.34 + .14 * delay
        pose(card, COLLAPSE + .14 * delay, position, 1)
        trail = stroke(f"{card.name} | {mat.name} trail",
                       [sample(start + (end - start) * step / 24) for step in range(25)],
                       mat, .016, False)
        trail.data.use_fill_caps = True
        key(trail.data, "bevel_factor_end", 0, gather)
        key(trail.data, "bevel_factor_end", 1, finish)
        trail.data.bevel_factor_mapping_end = "SPLINE"
        key(trail.data, "bevel_depth", .016, SOLID)
        key(trail.data, "bevel_depth", 0, 5.02)
        last_angle = 0
        for step in range(5):
            t = step / 4
            u = start + (end - start) * t
            x, y, z = sample(u)
            ahead, behind = sample(u + .002), sample(u - .002)
            angle = math.atan2(ahead[1] - behind[1], ahead[0] - behind[0])
            # Rectangular cards can use either tangent direction; pick the closer one.
            last_angle += (angle - last_angle + math.pi / 2) % math.pi - math.pi / 2
            if step == 0:
                pose(card, gather - .18, (x * .79 + position.x * .21,
                                          y * .79 + position.y * .21, z + .035), .37, last_angle * .6)
            pose(card, gather + (finish - gather) * t, (x, y, z + .035), .14 - .06 * t, last_angle)
        pose(card, SOLID, (x, y, z + .035), .08, last_angle)
        pose(card, 4.97, (x, y, z + .035), 0, last_angle)


def problem_grid(problems, rim, cloud, aqua, white, muted, font):
    use_collection("01 | The 50 problems")
    edge = material("Card edge", (.095, .30, .42))
    face = material("Card face", (.020, .053, .091))
    mesh = card_mesh(edge, face)
    cards = []
    titles = []
    for i, problem in enumerate(problems):
        col, row = divmod(i, 10)
        position = Vector(((col - 2) * 1.85, (4.5 - row) * .575 - .07, 0))
        label = f"{problem['position']:02d}"
        card = group(f"Card {label} | {problem['title']}")
        cards.append((card, position))
        body = bpy.data.objects.new(f"Card {label} body", mesh)
        bpy.context.collection.objects.link(body)
        body.parent = card
        titles.append(type_label(f"Problem {label} title", problem["title"], .17,
                                 (-.79, 0, .01), white, font, card, wrap_width=1.58))
        type_label(f"Problem {label} number", label, .116, (0, .173, .01), aqua, font, card)
        first = .035 + .04 * row + .012 * col
        pose(card, first, (position.x, position.y - .16, position.z), 0)
        pose(card, first + .43, position, 1)
        pose(card, GRID_READY, position, 1)
        pose(card, COLLAPSE, position, 1)

    # Keep the exact string in each FONT object; Blender wraps it without inserting
    # newlines. Fit the longest titles and center the actual ink below the number.
    bpy.context.view_layer.update()
    for label in titles:
        box = label.bound_box
        width, height = box[6][0] - box[0][0], box[6][1] - box[0][1]
        label.data.size *= min(1, 1.58 / width, .32 / height)
    bpy.context.view_layer.update()
    for label in titles:
        box = label.bound_box
        label.location.y = -.043 - (box[0][1] + box[6][1]) / 2

    headline = group("Problem grid masthead | animated")
    type_label("Problem grid title", "S Q L   5 0   /   T H E   P R O B L E M S", .18,
               (0, 0, 0), white, font, headline)
    for side in (-1, 1):
        line = stroke("Masthead rule", [(side * 2.0, 0, 0), (side * 4.25, 0, 0)], muted, .006)
        line.parent = headline
    reveal(headline, .03, .62, (0, 3.045, 0))
    pose(headline, COLLAPSE, (0, 3.045, 0), 1)
    pose(headline, 3.57, (0, 3.17, 0), 0)

    use_collection("02 | Card traces")
    silver = material("Rim", (.35, .67, 1), strength=1.65)
    cyan = material("Cloud", (.015, .66, 1), strength=2.2)
    trace_cards(cards, ((sampled_loop(rim), 32, silver), (sampled_loop(cloud), 18, cyan)))


def make_scene(name, output, problems):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 1, FPS * DURATION
    scene.view_settings.view_transform = "Standard"

    use_collection("00 | Stage")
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
    # Farther back than the rotating badge, including its edge-on poses.
    plane("Backdrop", (0, 0, -2.42), (5.1, 3.9), background)
    for x in range(-12, 13):
        plane("Vertical grid", (x * .4, 0, -2.38), (.003, 3.8), grid)
    for y in range(-9, 10):
        plane("Horizontal grid", (0, y * .4, -2.38), (5.1, .003), grid)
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
    sans_path = fonts / "seguisb.ttf"
    serif = bpy.data.fonts.load(str(ser_path)) if ser_path.is_file() else None
    bold = bpy.data.fonts.load(str(bold_path)) if bold_path.is_file() else serif
    sans = bpy.data.fonts.load(str(sans_path)) if sans_path.is_file() else None
    use_collection("03 | SQL badge")
    rim, cloud = rounded_badge(metal, dark, neon)
    problem_grid(problems, rim, cloud, aqua, white, muted, sans)

    use_collection("04 | Final certificate")
    captions = group("Certificate captions | animated")
    type_label("Eyebrow", "S T U D Y   P L A N   M I L E S T O N E", .16, (0, 2.84, 0), aqua, parent=captions)
    type_label("Disclaimer", "PERSONAL ACHIEVEMENT  /  NOT A LEETCODE CREDENTIAL", .13,
               (0, -2.99, 0), muted, parent=captions)
    reveal(captions, 7.47, 8.24, (0, 0, 0))
    title = group("Title | animated")
    type_label("Certificate title", "Certificate of Completion", .56, (0, 0, 0), white, serif, title)
    type_label("Presented to", "P R E S E N T E D   T O", .15, (0, -.58, 0), muted, parent=title)
    reveal(title, 7.55, 8.38, (0, .16, 0))
    recipient = group("Recipient | animated")
    type_label("Recipient", name, .76, (0, 0, 0), white, bold, recipient)
    rule = stroke("Title underline", [(-2.25, -.47, 0), (2.25, -.47, 0)], aqua, .008)
    rule.parent = recipient
    type_label("Milestone", "Completed the LeetCode SQL 50 study plan", .24, (0, -.92, 0), muted, parent=recipient)
    reveal(recipient, 7.84, FINAL_HOLD, (0, -1.13, 0))

    for title, time in (("Grid ready", GRID_READY), ("Collapse and trace", COLLAPSE),
                        ("Solid badge reveal", SOLID), ("Shine sweep", SHINE_START),
                        ("360 degree Y flip", FLIP_START), ("Badge docks", FLIP_END),
                        ("Final certificate", FINAL_HOLD)):
        scene.timeline_markers.new(title, frame=at(time))
    scene.frame_set(at(FINAL_HOLD))
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active
                view.region_3d.view_perspective = "CAMERA"
                view.overlay.show_overlays = False
                if screen.name == "Layout":
                    view.shading.type = "RENDERED"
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
    args.add_argument("--stills", nargs="+", type=int, metavar="FRAME", help="Render selected frames as PNGs")
    args.add_argument("--output", type=Path, default=HERE / "output" / "problems-reveal")
    options = args.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    if any(not 1 <= frame <= FPS * DURATION for frame in options.stills or []):
        args.error(f"--stills frames must be in 1–{FPS * DURATION}")
    problems = load_problems()
    output = options.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    name = " ".join(options.name.split()) or "Your Name"
    scene = make_scene(name, output, problems)
    if options.render:
        bpy.ops.render.render(animation=True)
    if options.poster or options.stills:
        scene.render.image_settings.media_type = "IMAGE"
        scene.render.image_settings.file_format = "PNG"
        stills = [(frame, f"reveal-{frame:04d}.png") for frame in options.stills or []]
        if options.poster:
            stills.append((at(FINAL_HOLD), "sql-50-achievement-preview.png"))
        for frame, filename in stills:
            scene.frame_set(frame)
            scene.render.filepath = str(output / filename)
            bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
