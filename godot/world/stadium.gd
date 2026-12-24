class_name Stadium
extends Node3D
## The stadium for a set of stand levels. Numbers from x_stadium.js. Used on the grounds and on matchday.

const HALF := Vector2(43, 29)  # pitch half size
const GAP := 4.0
const SPEC := {  # per level: tiers [rows, row depth, row height, base height, offset]
	"s": [[[6, 1.2, 0.55, 0, 0]], [[12, 1.15, 0.78, 0, 0]], [[12, 1.15, 0.78, 0, 0], [12, 1.1, 1.0, 11.4, 1.8]]],
	"n": [[[6, 1.2, 0.55, 0, 0]], [[11, 1.15, 0.78, 0, 0]], [[11, 1.15, 0.78, 0, 0], [12, 1.1, 1.0, 10.6, 1.8]]],
	"w": [[[5, 1.2, 0.55, 0, 0]], [[13, 1.15, 0.8, 0, 0]]],
	"e": [[[7, 1.2, 0.55, 0, 0]], [[16, 1.25, 0.85, 0, 0]], [[30, 1.05, 0.88, 0, 0]]]}
const TURN := {"e": 0.0, "w": PI, "n": PI / 2, "s": -PI / 2}

var crowd: MultiMeshInstance3D
var _seats: Array[Transform3D] = []


## up: levels of the st_* facilities, corners, roof, stadlights. fill: share of the seats that are taken.
func _init(up: Dictionary, seat: String, seat2: String, fill := 0.0, lights_on := false) -> void:
	var k := MeshKit.new()
	var glow := MeshKit.new()
	var box := MeshKit.unit_box()
	k.flat(0, 0, 96, 68, "#3f7d43", 0.02)
	k.pitch(0, 0, HALF.x * 2, HALF.y * 2, ["#3d8f46", "#46a050"])
	var lv := {"s": up.get("st_main", 0), "n": up.get("st_back", 0), "w": up.get("st_west", 0), "e": up.get("st_wall", 0)}
	var depth := {}
	var height := {}
	for side in SPEC:
		var end: bool = side == "e" or side == "w"
		var length := (HALF.y if end else HALF.x) * 2 + GAP * 2
		var start := (HALF.x if end else HALF.y) + GAP
		var b := Basis(Vector3.UP, TURN[side])
		var d := start
		var top := 0.0
		var tiers: Array = SPEC[side][lv[side]]
		for t in tiers:
			d += t[4]
			for r in int(t[0]):
				var y: float = t[3] + (r + 1) * t[2]
				var x: float = d + (r + 0.5) * t[1]
				var low: float = 0.0 if t[3] == 0 else t[3] - 0.5
				k.add(box, Transform3D(b * Basis.from_scale(Vector3(t[1], y - low, length)), b * Vector3(x, (y + low) / 2, 0)), "#a9aeb2" if r % 2 else "#b5babe")
				if lv[side] > 0:
					k.add(box, Transform3D(b * Basis.from_scale(Vector3(0.45, 0.35, length - 1)), b * Vector3(x + 0.25, y + 0.17, 0)), seat2 if r % 6 == 5 else seat)
				for s in int(length / 1.05) - 1:
					_seats.append(Transform3D(b, b * Vector3(x, y, -length / 2 + 1 + s * 1.05)))
			d += t[0] * t[1]
			top = maxf(top, t[3] + t[0] * t[2])
		k.add(box, Transform3D(b * Basis.from_scale(Vector3(0.8, top + 1.5, length)), b * Vector3(d + 0.4, (top + 1.5) / 2, 0)), "#d9dde0")
		if tiers.size() > 1:
			glow.add(box, Transform3D(b * Basis.from_scale(Vector3(0.3, 1.6, length - 4)), b * Vector3(d - tiers[1][0] * tiers[1][1] - 0.2, tiers[1][3] - 1.2, 0)), "#9fc6d8")
		depth[side] = d
		height[side] = top
		if up.get("roof", 0) and lv[side] > 0:
			k.add(box, Transform3D(b * Basis(Vector3.BACK, 0.07) * Basis.from_scale(Vector3(d - start + 2, 0.4, length + 4)), b * Vector3((start + d) / 2, top + 6, 0)), "#e3e7ea")
			for q in [-0.45, 0.0, 0.45]:
				k.cyl(b * Vector3(d + 1.5, (top + 13) / 2, q * length), 0.45, top + 13, seat, 0.7)
	if up.get("corners", 0):
		for sx in ["w", "e"]:
			for sz in ["n", "s"]:
				var h := minf(height[sx], height[sz])
				var kx := 1 if sx == "e" else -1
				var kz := 1 if sz == "s" else -1
				for r in 8:  # steps rise away from the pitch
					var x0 := lerpf(HALF.x + GAP, depth[sx], r / 8.0)
					var z0 := lerpf(HALF.y + GAP, depth[sz], r / 8.0)
					k.box(Vector3(kx * (x0 + depth[sx]) / 2, h * (r + 1) / 16.0, kz * (z0 + depth[sz]) / 2), Vector3(depth[sx] - x0, h * (r + 1) / 8.0, depth[sz] - z0), "#b5babe" if r % 2 else seat)
	if up.get("stadlights", 0):
		for sx in [-1, 1]:
			for sz in [-1, 1]:
				var at := Vector3(sx * (HALF.x + 11), 0, sz * (HALF.y + 11))
				k.cyl(at + Vector3.UP * 19, 0.7, 38, "#9aa5a0", 0.6)
				glow.box(at + Vector3.UP * 38, Vector3(6, 4, 0.5), "#fffbe6", Vector3(0, atan2(-sx, -sz), 0))
	add_child(k.commit())
	if not glow.is_empty():
		var gm := StandardMaterial3D.new()
		gm.vertex_color_use_as_albedo = true
		gm.vertex_color_is_srgb = true
		if lights_on:
			gm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		add_child(glow.commit(gm))
	if fill > 0:
		_add_crowd(fill, [seat, seat, seat2, "#e8e4da", "#3a4a5e", "#8f3a34"])


func _add_crowd(fill: float, colors: Array) -> void:
	seed(7)
	_seats.shuffle()
	var n := mini(2600, int(_seats.size() * clampf(fill, 0.05, 1.0)))
	randomize()
	var k := MeshKit.new()
	k.box(Vector3(0, 0.5, 0), Vector3(0.4, 0.7, 0.55), "#ffffff")
	k.ball(Vector3(0, 1.02, 0), Vector3.ONE * 0.2, "#e2b48e", 6)
	var sh := Shader.new()
	sh.code = "shader_type spatial;\nuniform float cheer = 0.0;\nvoid vertex() { VERTEX.y += abs(sin(TIME * 7.0 + float(INSTANCE_ID) * 1.7)) * cheer; }\nvoid fragment() { ALBEDO = pow(COLOR.rgb, vec3(2.2)); ROUGHNESS = 1.0; }"
	var mat := ShaderMaterial.new()
	mat.shader = sh
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = k.commit(mat).mesh
	mm.instance_count = n
	for i in n:
		mm.set_instance_transform(i, _seats[i])
		mm.set_instance_color(i, Color(colors[i % colors.size()]))
	crowd = MultiMeshInstance3D.new()
	crowd.multimesh = mm
	crowd.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(crowd)


func set_cheer(v: float) -> void:
	if crowd:
		(crowd.multimesh.mesh.surface_get_material(0) as ShaderMaterial).set_shader_parameter("cheer", v)
