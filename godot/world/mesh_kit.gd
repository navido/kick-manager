class_name MeshKit
extends RefCounted
## Collects simple shapes into one mesh with vertex colours. One mesh is one draw call,
## which matters on phones.

static var _cache := {}
static var _solid: StandardMaterial3D

var _v := PackedVector3Array()
var _n := PackedVector3Array()
var _c := PackedColorArray()
var _i := PackedInt32Array()


static func solid_material() -> StandardMaterial3D:
	if _solid == null:
		_solid = StandardMaterial3D.new()
		_solid.vertex_color_use_as_albedo = true
		_solid.vertex_color_is_srgb = true
		_solid.roughness = 0.9
	return _solid


static func _arrays(key: String, make: Callable) -> Array:
	if not _cache.has(key):
		_cache[key] = make.call().get_mesh_arrays()
	return _cache[key]


func add(arrays: Array, t: Transform3D, color: Variant) -> void:
	var base := _v.size()
	var col := Color(color)
	var nb := t.basis.inverse().transposed()
	for v in arrays[Mesh.ARRAY_VERTEX]:
		_v.append(t * v)
		_c.append(col)
	for n in arrays[Mesh.ARRAY_NORMAL]:
		_n.append((nb * n).normalized())
	for i in arrays[Mesh.ARRAY_INDEX]:
		_i.append(base + i)


static func _xf(pos: Vector3, size: Vector3, rot: Vector3) -> Transform3D:
	return Transform3D(Basis.from_euler(rot) * Basis.from_scale(size), pos)


static func unit_box() -> Array:
	return _arrays("box", func():
		var m := BoxMesh.new()
		m.size = Vector3.ONE
		return m)


func box(pos: Vector3, size: Vector3, color: Variant, rot := Vector3.ZERO) -> void:
	add(unit_box(), _xf(pos, size, rot), color)


## Cylinder with radius r at the bottom and r * top at the top.
func cyl(pos: Vector3, r: float, h: float, color: Variant, top := 1.0, sides := 8, rot := Vector3.ZERO) -> void:
	add(_arrays("cyl%.2f_%d" % [top, sides], func():
		var m := CylinderMesh.new()
		m.top_radius = top
		m.bottom_radius = 1
		m.height = 1
		m.radial_segments = sides
		m.rings = 0
		return m), _xf(pos, Vector3(r, h, r), rot), color)


func ball(pos: Vector3, size: Vector3, color: Variant, seg := 8, rot := Vector3.ZERO) -> void:
	add(_arrays("ball%d" % seg, func():
		var m := SphereMesh.new()
		m.radius = 1
		m.height = 2
		m.radial_segments = seg
		m.rings = maxi(3, seg / 2)
		return m), _xf(pos, size, rot), color)


## Gable roof. The ridge runs along x.
func gable(pos: Vector3, size: Vector3, color: Variant, turn := 0.0) -> void:
	add(_arrays("prism", func():
		var m := PrismMesh.new()
		m.size = Vector3.ONE
		return m), Transform3D(Basis(Vector3.UP, PI / 2 + turn) * Basis.from_scale(Vector3(size.z, size.y, size.x)), pos), color)


func flat(x: float, z: float, w: float, d: float, color: Variant, y := 0.02, turn := 0.0) -> void:
	add(_arrays("plane", func():
		var m := PlaneMesh.new()
		m.size = Vector2.ONE
		return m), _xf(Vector3(x, y, z), Vector3(w, 1, d), Vector3(0, turn, 0)), color)


func line(x1: float, z1: float, x2: float, z2: float, w: float, color: Variant, y := 0.03) -> void:
	var d := Vector2(x2 - x1, z2 - z1)
	flat((x1 + x2) / 2, (z1 + z2) / 2, w, d.length() + w, color, y, atan2(d.x, d.y))


func ring(x: float, z: float, r: float, w: float, color: Variant, y := 0.03, from := 0.0, to := TAU) -> void:
	var n := maxi(8, int(24 * (to - from) / TAU))
	for i in n:
		var a := lerpf(from, to, float(i) / n)
		var b := lerpf(from, to, float(i + 1) / n)
		line(x + cos(a) * r, z + sin(a) * r, x + cos(b) * r, z + sin(b) * r, w, color, y)


## A football pitch with mowing stripes, lines and two goals.
func pitch(x: float, z: float, w: float, d: float, green: Array, goals := true) -> void:
	var n := 14
	flat(x, z, w + 6, d + 6, green[0], 0.03)
	for i in n:
		flat(x - w / 2 + (i + 0.5) * w / n, z, w / n, d, green[i % 2], 0.045)
	var c := "#eef4ea"
	var hw := w / 2
	var hd := d / 2
	var y := 0.06
	for s in [-1, 1]:
		line(x - hw, z + s * hd, x + hw, z + s * hd, 0.16, c, y)
		line(x + s * hw, z - hd, x + s * hw, z + hd, 0.16, c, y)
		for b in [[0.16, 0.24], [0.06, 0.1]]:
			var bx: float = x + s * (hw - w * b[0])
			line(bx, z - d * b[1], bx, z + d * b[1], 0.16, c, y)
			for q in [-1, 1]:
				line(x + s * hw, z + q * d * b[1], bx, z + q * d * b[1], 0.16, c, y)
		flat(x + s * (hw - w * 0.11), z, 0.35, 0.35, c, y)
		if goals:
			var gx: float = x + s * hw
			for q in [-3.66, 3.66]:
				cyl(Vector3(gx, 1.22, z + q), 0.07, 2.44, "#ffffff")
				box(Vector3(gx + s * 0.9, 1.22, z + q), Vector3(1.8, 0.05, 0.05), "#dfe5e8", Vector3(0, 0, -s * 0.93))
			cyl(Vector3(gx, 2.44, z), 0.07, 7.4, "#ffffff", 1.0, 8, Vector3(PI / 2, 0, 0))
			for q in 13:  # net
				box(Vector3(gx + s * 0.95, 1.2, z - 3.6 + q * 0.6), Vector3(0.03, 3.0, 0.03), "#d5dde0", Vector3(0, 0, s * 0.67))
			for q in 5:
				box(Vector3(gx + s * (0.1 + q * 0.42), 2.35 - q * 0.52, z), Vector3(0.03, 0.03, 7.3), "#d5dde0")
	line(x, z - hd, x, z + hd, 0.16, c, y)
	ring(x, z, d * 0.14, 0.16, c, y)


func tree(x: float, z: float, s: float, kind: int, rot: float) -> void:
	cyl(Vector3(x, 1.2 * s, z), 0.28 * s, 2.4 * s, "#6b4a32", 0.65, 5)
	if kind == 1:
		cyl(Vector3(x, 4.0 * s, z), 1.8 * s, 4.2 * s, "#2f6b3c", 0.0, 7)
		cyl(Vector3(x, 5.7 * s, z), 1.35 * s, 3.2 * s, "#3a7d45", 0.0, 7)
		return
	var cols := ["#4f8f3f", "#5a9c46", "#447f3a", "#6aa04c"]
	for i in 3:
		var a := rot + i * 2.1
		ball(Vector3(x + cos(a) * 0.7 * s, (3.3 + i * 0.6) * s, z + sin(a) * 0.7 * s), Vector3.ONE * (1.55 - i * 0.2) * s, cols[(i + int(absf(x))) % 4], 6, Vector3(0, a, 0))


func is_empty() -> bool:
	return _v.is_empty()


func commit(material: Material = null) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	if _v.is_empty():
		return mi
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = _v
	arr[Mesh.ARRAY_NORMAL] = _n
	arr[Mesh.ARRAY_COLOR] = _c
	arr[Mesh.ARRAY_INDEX] = _i
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	m.surface_set_material(0, material if material else solid_material())
	mi.mesh = m
	return mi
