class_name Grounds
extends Node3D
## The club grounds: training pitch, buildings that grow with their levels, the town and the people.
## Positions come from d_world.js, d2_town.js and q_build.js.

const STADIUM_AT := Vector3(290, 0, -110)
## Tap areas: key -> [name, x, z, width, depth, height, facilities]
const SITES := {
	"heim": ["Clubhouse", -50, -16, 22, 14, 11, ["clubhaus", "lounge", "taktik", "video", "museum", "derby"]],
	"kabine": ["Dressing rooms", -50, 12, 20, 13, 8, ["gym", "recov", "icebath"]],
	"wart": ["Groundsman", 58, -24, 10, 8, 6, ["rasen", "flutlicht"]],
	"kiosk": ["Tea hut", -24, 36, 7, 5, 4, ["fanzone"]],
	"pitch": ["Training pitch", 8, -2, 70, 48, 0.2, ["rasen", "tribuene", "banden", "flutlicht", "screen"]],
	"passwand": ["Passing station", -14, 22, 7, 7, 2.5, ["passwand"]],
	"dummies": ["Duel garden", 6, 22, 7, 4, 2.5, ["dummies"]],
	"torwand": ["Shooting station", 26, 22, 8, 4, 3, ["torwand"]],
	"jugend": ["Youth pitch", 76, 14, 28, 38, 1, ["jugend", "akademie"]],
	"bus": ["Car park", 10, 52, 58, 22, 3.5, ["bus"]],
	"fanshop": ["Club shop", -50, 39, 15, 9, 6, ["fanshop"]],
	"fanclub": ["Supporters club", 80, -24, 13, 9, 8, ["fanclub"]],
	"marketing": ["Marketing office", -76, -8, 13, 8, 8, ["marketing"]],
	"presse": ["Press area", -76, 14, 12, 8, 6, ["presse"]],
	"slounge": ["Sponsor lounge", -50, -34, 14, 6, 6, ["slounge"]],
	"courts": ["Courts", 0, -62, 44, 18, 1, ["smallpitch", "padel", "bball"]],
	"secret": ["Closed pitch", 10, 88, 40, 26, 3, ["secret"]],
	"stadium": ["Stadium", 290, -110, 150, 110, 20, ["st_main", "st_back", "st_west", "st_wall", "corners", "roof", "stadlights"]]}

var people := {}  # player id -> Figure
var staff := {}  # staff id -> Figure
var sun := DirectionalLight3D.new()
var env := Environment.new()
var _dyn: Node3D
var _glow_mat := StandardMaterial3D.new()
var _balls: Array = []
var _train := {}
var _light := {}
var _wander := 0.0


func _ready() -> void:
	_glow_mat.vertex_color_use_as_albedo = true
	_glow_mat.vertex_color_is_srgb = true
	_glow_mat.emission_enabled = true
	_glow_mat.emission = Color("#ffcf80")
	_glow_mat.emission_energy_multiplier = 0
	env.background_mode = Environment.BG_COLOR
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 420
	sun.shadow_bias = 0.06
	add_child(sun)
	_build_static()
	rebuild()
	set_time(1, true)


func site_pos(key: String) -> Vector3:
	return Vector3(SITES[key][1], 0, SITES[key][2])


static func site_of(facility: String) -> String:
	for k in SITES:
		if facility in SITES[k][6]:
			return k
	return "heim"


func _build_static() -> void:
	var ground := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(1600, 1600)
	var gm := StandardMaterial3D.new()
	var tex := NoiseTexture2D.new()
	tex.seamless = true
	tex.noise = FastNoiseLite.new()
	tex.noise.frequency = 0.02
	var grad := Gradient.new()
	grad.set_color(0, Color("#548f40"))
	grad.set_color(1, Color("#6da652"))
	tex.color_ramp = grad
	gm.albedo_texture = tex
	gm.uv1_scale = Vector3(18, 18, 1)
	gm.roughness = 1
	pm.material = gm
	ground.mesh = pm
	add_child(ground)
	var k := MeshKit.new()
	var path := "#cdbf9f"
	for p in [[-36, -6, -36, 40, 3.4], [-36, 30, 60, 30, 3.4], [-36, -6, -30, -6, 3], [46, -24, 46, 30, 3], [-36, -30, -36, -6, 3], [0, 30, 0, 44, 3.4], [40, 30, 40, 44, 3.4], [-62, -4, -36, -4, 2.6], [-62, 24, -36, 24, 2.6], [46, -18, 80, -18, 2.6]]:
		k.line(p[0], p[1], p[2], p[3], p[4], path, 0.025)
	for z in [-29, 25]:
		for y in [0.6, 1.15]:
			k.box(Vector3(8, y, z), Vector3(76, 0.08, 0.08), "#7a858c")
		for x in range(-30, 47, 4):
			k.box(Vector3(x, 0.6, z), Vector3(0.1, 1.2, 0.1), "#59636a")
	for x in [-30, 46]:
		k.box(Vector3(x, 1.15, -2), Vector3(0.08, 0.08, 54), "#7a858c")
		for z in range(-29, 26, 4):
			k.box(Vector3(x, 0.6, z), Vector3(0.1, 1.2, 0.1), "#59636a")
	for x in range(-30, 47, 2):
		k.ball(Vector3(x, 0.6, -31.2 + (x % 3) * 0.1), Vector3(1.2, 0.8, 0.9), "#3f7a3a", 6)
	# Car park
	k.flat(10, 52, 58, 22, "#4a4e52", 0.03)
	for x in range(-14, 38, 3):
		for z in [44.5, 59.5]:
			k.flat(x, z, 0.14, 5, "#e8e4d8", 0.045)
	var r := JsRng.new(55)
	for x in range(-10, 36, 3):
		if r.next() < 0.45:
			_car(k, x + 1.5, 59.5, 0, r.pick(["#c8ccd0", "#1d1f22", "#7a1f1f", "#2a4d7a", "#e7e7e2", "#9a7b3c"]))
	for x in [-20, 0, 20]:
		k.box(Vector3(x, 0.55, 27.4), Vector3(2.6, 0.12, 0.6), "#8a5f3c")
		k.box(Vector3(x, 0.95, 27.8), Vector3(2.6, 0.5, 0.12), "#8a5f3c")
	_town(k)
	k.flat(290, -44, 176, 30, "#b9b3a6", 0.03)
	add_child(k.commit())


static func _car(k: MeshKit, x: float, z: float, turn: float, color: String) -> void:
	var b := Basis(Vector3.UP, turn)
	var at := Vector3(x, 0, z)
	k.box(at + Vector3.UP * 0.65, Vector3(1.8, 0.7, 4.2), color, Vector3(0, turn, 0))
	k.box(at + b * Vector3(0, 1.25, -0.3), Vector3(1.55, 0.6, 2.3), "#1c2731", Vector3(0, turn, 0))
	for sx in [-0.9, 0.9]:
		for sz in [-1.3, 1.3]:
			k.cyl(at + b * Vector3(sx, 0.34, sz), 0.34, 0.25, "#151515", 1.0, 8, Vector3(0, turn, PI / 2))


func _town(k: MeshKit) -> void:
	var r := JsRng.new(31)
	var roads := [[-300, 116, 420, 116], [-108, -260, -108, 260], [128, -260, 128, 260], [-300, -92, 200, -92], [30, 63, 30, 116]]
	for q in roads:
		k.line(q[0], q[1], q[2], q[3], 9, "#b4ada0", 0.028)
		k.line(q[0], q[1], q[2], q[3], 6.4, "#54585c", 0.035)
	var free := func(x: float, z: float, m: float) -> bool:
		if x > -92 - m and x < 100 + m and z > -76 - m and z < 104 + m:
			return false
		if x > 195 - m and x < 385 + m and z > -185 - m and z < -25 + m:
			return false
		for q in roads:
			if x > minf(q[0], q[2]) - 5 - m and x < maxf(q[0], q[2]) + 5 + m and z > minf(q[1], q[3]) - 5 - m and z < maxf(q[1], q[3]) + 5 + m:
				return false
		return true
	var walls := ["#e9dcc4", "#d8c3a5", "#b5653f", "#efe6d6", "#c9b8a0", "#a85a44"]
	var roofs := ["#8e3b2c", "#6b3a30", "#4a4f57", "#7d4a36"]
	for gx in range(-250, 260, 20):
		for gz in range(-210, 230, 22):
			var x := gx + r.next() * 5
			var z := gz + r.next() * 5
			var a := r.next()
			var b := r.next()
			if not free.call(x, z, 6.0):
				continue
			if a < 0.24:
				for i in 3:
					k.tree(x + i * 4 - 4, z + b * 5, 1.0 + b * 0.5, int(b * 3) % 2, i)
				continue
			var w := 8 + b * 5
			var h := 5.5 if a < 0.8 else 9.0
			var turn := PI / 2 if b > 0.6 else 0.0
			var rot := Vector3(0, turn, 0)
			k.box(Vector3(x, h / 2, z), Vector3(w, h, 8), r.pick(walls), rot)
			k.gable(Vector3(x, h + 1.7, z), Vector3(w + 1, 3.4, 9.2), r.pick(roofs), turn)
			for f in int(h / 2.8):
				k.box(Vector3(x, 1.7 + f * 2.8, z), Vector3(w * 0.72, 1.1, 8.1), "#4f6f86", rot)
				k.box(Vector3(x, 1.7 + f * 2.8, z), Vector3(w + 0.1, 1.1, 5.2), "#4f6f86", rot)
			if b < 0.5:
				k.tree(x + w * 0.5 + 3, z + 4, 0.9, 0, b * 6)
	for i in 70:
		var x := -90 + r.next() * 190
		var z := -74 + r.next() * 176
		if x > -70 and x < 96 and z > -48 and z < 72 or absf(x - 30) < 8 or (x > -30 and x < 40 and z < -48) or (x > -16 and x < 36 and z > 70):
			continue
		k.tree(x, z, 0.9 + r.next() * 0.6, i % 4 / 3, i)
	for p in [[-64, -34], [-66, 0], [-10, -40], [22, -40], [66, -6], [-40, 50], [-28, -36], [54, 36]]:
		k.tree(p[0], p[1], 1.15, 0, p[0])


func _house(k: MeshKit, g: MeshKit, x: float, z: float, w: float, d: float, h: float, wall: String, roof: String, rh := 0.0, sign_text := "", sign_bg := "#14181b") -> void:
	k.box(Vector3(x, h / 2, z), Vector3(w, h, d), wall)
	k.box(Vector3(x, 0.25, z), Vector3(w + 0.3, 0.5, d + 0.3), "#6d6a63")
	if rh > 0:
		k.gable(Vector3(x, h + rh / 2, z), Vector3(w + 1.2, rh, d + 1.6), roof)
		k.box(Vector3(x + w * 0.3, h + rh * 0.7, z - d * 0.15), Vector3(1, 2.2, 1), "#8a4a3a")
	else:
		k.box(Vector3(x, h + 0.3, z), Vector3(w + 0.6, 0.6, d + 0.6), roof)
		k.box(Vector3(x - w * 0.2, h + 1.0, z), Vector3(1.6, 0.9, 1.1), "#9aa2a8")
	for f in maxi(1, roundi(h / 3.4)):
		var n := maxi(1, int(w / 3.2))
		for i in n:
			var wx := x - w / 2 + (i + 0.5) * w / n
			if f == 0 and absf(wx - x) < 1.6:
				continue
			k.box(Vector3(wx, 1.9 + f * 3.3, z + d / 2), Vector3(1.7, 1.9, 0.1), "#f4f1ea")
			g.box(Vector3(wx, 1.9 + f * 3.3, z + d / 2 + 0.04), Vector3(1.4, 1.6, 0.1), "#6f93ab")
		for i in maxi(1, int(d / 4)):
			var wz := z - d / 2 + (i + 0.5) * d / maxi(1, int(d / 4))
			k.box(Vector3(x + w / 2, 1.9 + f * 3.3, wz), Vector3(0.1, 1.9, 1.7), "#f4f1ea")
			g.box(Vector3(x + w / 2 + 0.04, 1.9 + f * 3.3, wz), Vector3(0.1, 1.6, 1.4), "#6f93ab")
	k.box(Vector3(x, 1.3, z + d / 2 + 0.05), Vector3(1.8, 2.6, 0.2), "#4a3324")
	k.box(Vector3(x, 2.9, z + d / 2 + 0.8), Vector3(3.6, 0.2, 1.6), "#3a3f44")
	if sign_text:
		_sign(k, sign_text, sign_bg, Vector3(x, h - 0.5 if h > 4 else h + 0.2, z + d / 2 + 0.12))


func _sign(k: MeshKit, text: String, bg: String, at: Vector3) -> void:
	k.box(at, Vector3(text.length() * 0.62 + 1.2, 1.4, 0.16), bg)
	var l := Label3D.new()
	l.text = text
	l.font = UiKit.COND
	l.font_size = 64
	l.pixel_size = 0.018
	l.outline_size = 0
	l.modulate = Color.BLACK if U.lum(bg) > 0.55 else Color.WHITE
	l.position = at + Vector3(0, 0, 0.1)
	_dyn.add_child(l)


## Builds everything that depends on facility levels. Call it after each upgrade.
func rebuild() -> void:
	if _dyn:
		_dyn.queue_free()
	_dyn = Node3D.new()
	add_child(_dyn)
	var k := MeshKit.new()
	var g := MeshKit.new()
	var cc: Array = Game.club_colors()
	var bright: String = cc[1]
	var up := Game.up
	# Clubhouse
	var L: int = up.call("clubhaus")
	if L < 4:
		_house(k, g, -50, -16, 20, 12, 10.2 if L >= 3 else 7.0, "#efe6d6", "#8e3b2c", 4.4, "CLUBHOUSE", bright)
	else:
		_house(k, g, -50, -16, 22, 12, 10.6, "#f4f4f1", "#2a3036", 0, "CLUBHOUSE", bright)
	if L >= 1:
		k.box(Vector3(-50, 0.15, -7.6), Vector3(17, 0.3, 4.4), "#8a5f3c")
		for dx in [-6, 6]:
			_parasol(k, -50 + dx, -7.4, bright)
	if L >= 2:
		g.box(Vector3(-36.6, 2.2, -16), Vector3(6, 4.4, 9), "#a9d3e6")
		k.box(Vector3(-36.6, 4.6, -16), Vector3(6.6, 0.4, 9.6), "#2f363c")
	var lo: int = up.call("lounge")
	for i in lo * 2:
		var x := -57.0 + i * 2.8
		k.box(Vector3(x, 0.75, -3.4), Vector3(2.2, 0.1, 0.8), "#8a5f3c")
		k.box(Vector3(x, 0.45, -2.6), Vector3(2.2, 0.08, 0.5), "#8a5f3c")
	if lo >= 3:
		k.box(Vector3(-62, 2, -3.4), Vector3(0.3, 3, 5), "#22303c")
		g.box(Vector3(-61.8, 2, -3.4), Vector3(0.1, 2.6, 4.6), "#5fd0ff")
	if up.call("museum"):
		_house(k, g, -50, -48, 14, 8, 5, "#d9d2c4", "#4a4f57", 3, "MUSEUM", cc[0])
	# Dressing rooms and gym
	L = up.call("gym")
	_house(k, g, -50, 12, 18, 11, 7.8 if L >= 2 else 4.6, "#e3ddd0", "#3f5566", 0, "DRESSING ROOMS", "#1b2229")
	if L >= 1:
		g.box(Vector3(-63, 2, 12), Vector3(7, 4, 9), "#a9d3e6")
		k.box(Vector3(-63, 4.2, 12), Vector3(7.6, 0.4, 9.6), "#2f363c")
	if L >= 3:
		k.box(Vector3(-63, 1.4, 21), Vector3(4, 2.8, 3.4), "#8a5f3c")
	if L >= 4:
		k.box(Vector3(-55, 0.12, 22), Vector3(9, 0.24, 5.4), "#e8e4da")
		g.box(Vector3(-55, 0.2, 22), Vector3(8, 0.16, 4.4), "#58c4e8")
	if L >= 5:
		g.box(Vector3(-55, 2, 22), Vector3(10, 0.2, 6.2), "#a9d3e6")
		for sx in [-5, 5]:
			for sz in [-3, 3]:
				k.box(Vector3(-55 + sx, 1, 22 + sz), Vector3(0.25, 2, 0.25), "#3a4148")
	_house(k, g, 58, -24, 9, 7, 3.4, "#e9dcc4", "#7d8f5a", 2.4, "GROUNDSMAN")
	_house(k, g, -24, 36, 6, 4, 3, "#efe6d6", bright, 0, "TEA HUT", "#1b2229")
	if up.call("fanzone"):
		for i in 3:
			k.box(Vector3(-28 + i * 5, 1.4, 44), Vector3(4, 2.4, 2.2), [bright, "#d6574a", "#4a90c2"][i])
			k.box(Vector3(-28 + i * 5, 2.4, 45.6), Vector3(3.6, 0.1, 1.4), "#f4f1ea", Vector3(0.3, 0, 0))
	# Training pitch
	var green: Array = [["#5c8f45", "#64984b"], ["#3d8f46", "#46a050"], ["#368b41", "#43a34e"], ["#2f8a3e", "#41a94e"]][up.call("rasen")]
	k.pitch(8, -2, 64, 42, green)
	# Stations
	var pw: int = up.call("passwand")
	if pw == 0:
		k.box(Vector3(-14, 0.7, 22), Vector3(4, 1.4, 0.25), "#8a5f3c")
	elif pw == 1:
		for i in 3:
			k.box(Vector3(-16 + i * 2, 0.7, 22), Vector3(1.4, 1, 0.12), "#2f3b46", Vector3(-0.3, 0, 0))
	else:
		k.box(Vector3(-14, 0.1, 22), Vector3(6, 0.15, 5.4), "#1d2328")
		for i in 4:
			var a := i * PI / 2
			k.box(Vector3(-14 + cos(a) * 2.6, 1.2, 22 + sin(a) * 2.4), Vector3(2.2, 2.2, 0.2), "#4b78a8" if i % 2 else "#7a5fa8", Vector3(0, -a + PI / 2, 0))
	var tw: int = up.call("torwand")
	if tw == 0:
		k.box(Vector3(26, 1.4, 22), Vector3(5, 2.2, 0.15), "#f4f4f2")
		for q in [[-1.2, 0.9], [1.3, 1.7]]:
			k.cyl(Vector3(26 + q[0], q[1], 22), 0.4, 0.2, "#2a6a3c", 1.0, 14, Vector3(PI / 2, 0, 0))
	else:
		k.box(Vector3(26, 0.7, 22), Vector3(1.2, 1.4, 1.2), "#59636a")
		k.cyl(Vector3(26, 1.6, 21.8), 0.25, 1.2, "#ff7a5c", 1.0, 10, Vector3(PI / 2, 0, 0))
		if tw >= 2:
			g.box(Vector3(30, 1.2, 22), Vector3(1, 2.2, 0.4), "#5fd0ff")
	var dd: int = up.call("dummies")
	for i in 3:
		var x := 4.2 + i * 1.8
		if dd == 1:
			k.box(Vector3(x, 0.6, 22), Vector3(1.2, 1.2, 0.6), "#3a5ea8")
		else:
			k.cyl(Vector3(x, 0.85, 22), 0.32, 1.7, "#22303c" if dd else "#d8c27a")
			k.ball(Vector3(x, 1.9, 22), Vector3.ONE * 0.3, "#7fe0a0" if dd else "#d8c27a")
	if up.call("flutlicht"):
		for p in [[-30, -29], [46, -29], [-30, 25], [46, 25]]:
			k.cyl(Vector3(p[0], 8, p[1]), 0.26, 16, "#9aa5a0", 0.7)
			g.box(Vector3(p[0], 16.3, p[1]), Vector3(3, 1.6, 0.4), "#fffbe6", Vector3(0, atan2(8 - p[0], -2 - p[1]), 0))
	var tb: int = up.call("tribuene")
	if tb:
		for i in 4:
			k.box(Vector3(8, 0.25 + i * 0.55, -33 - i * 1.2), Vector3(24, 0.5 + i * 0.01, 1.2), "#8a8e92" if tb > 1 else "#8a5f3c")
			for s in 21:
				k.box(Vector3(-3 + s * 1.1, 0.68 + i * 0.55, -32.8 - i * 1.2), Vector3(0.5, 0.35, 0.45), bright if i % 2 else "#f2f2f2")
		if tb > 1:
			k.box(Vector3(8, 4.6, -35.4), Vector3(26, 0.25, 6.4), "#dfe3e6", Vector3(0.12, 0, 0))
			for x in [-4, 8, 20]:
				k.cyl(Vector3(x, 2.3, -38.2), 0.12, 4.6, "#9aa5a0")
	for i in Game.board_slots():
		var back := i >= 6
		var sp: Dictionary = Game.S.spons.boards[i] if i < Game.S.spons.boards.size() else {}
		var at := Vector3(-20 + (i % 6) * 7.2, 0.55, -27.6 if back else 23.4)
		k.box(at, Vector3(6.4, 1, 0.15), "#0b0f14" if up.call("banden") >= 3 else "#f4f4f2" if sp.is_empty() else bright)
		if not sp.is_empty() and back:
			_sign(k, sp.n.to_upper().left(12), bright, at)
	if up.call("screen"):
		k.box(Vector3(38, 4.4, -33), Vector3(10, 5.6, 0.5), "#14181b")
		g.box(Vector3(38, 4.4, -32.7), Vector3(9.4, 5, 0.1), "#5fa8d8")
		for x in [35, 41]:
			k.box(Vector3(x, 0.9, -33), Vector3(0.4, 1.8, 0.4), "#59636a")
	if up.call("jugend"):
		k.pitch(76, 14, 24, 32, ["#3f9148", "#48a052"], false)
	else:
		k.flat(76, 14, 26, 36, "#8f8466", 0.035)
		for i in 6:
			k.ball(Vector3(70 + (i * 37) % 14, 0.3, 4 + (i * 53) % 22), Vector3.ONE * (0.6 + i % 3 * 0.3), "#9b9280", 5)
		_sign(k, "BUILDING LAND", "#ffc43a", Vector3(76, 1.6, 32.2))
	_bus(k, up.call("bus"), cc)
	# Buildings of the club
	L = up.call("fanshop")
	if L == 1:
		k.box(Vector3(-50, 1.2, 40), Vector3(5, 2.4, 3), "#f4efe4")
		k.box(Vector3(-50, 2.5, 42), Vector3(5.6, 0.1, 2), bright, Vector3(0.3, 0, 0))
	elif L:
		_house(k, g, -50, 39, 15 if L > 2 else 10, 9 if L > 2 else 7, 6 if L > 2 else 4, "#efe6d6", bright, 0, "MEGASTORE" if L > 2 else "CLUB SHOP", bright)
	L = up.call("fanclub")
	if L:
		_house(k, g, 80, -24, 13 if L > 1 else 9, 8, 6 if L > 1 else 3.6, "#e9dcc4", "#4a4f57", 3, "SUPPORTERS CLUB" if L > 1 else "CLUB PUB", "#2b1d12")
	L = up.call("marketing")
	if L:
		_house(k, g, -76, -8, [0, 7, 10, 13][L], 7, [0, 3.4, 5, 8][L], "#e3e6e8", "#2b3238", 0, "MARKETING", "#22303c")
	L = up.call("presse")
	if L:
		_house(k, g, -76, 14, 12 if L > 1 else 8, 8 if L > 1 else 4, 6 if L > 1 else 3, "#c9d6e0" if L > 1 else "#2f5d8a", "#2b3238", 0, "MEDIA CENTRE" if L > 1 else "PRESS", "#1b2229")
	L = up.call("slounge")
	if L:
		_house(k, g, -50, -34, 14, 5, 6.6 if L > 1 else 3.4, "#a9c3d4", "#1d2328", 0, "BUSINESS CLUB" if L > 1 else "SPONSOR LOUNGE", "#1d2328")
	L = up.call("smallpitch")
	if L:
		for x in [-14, 2]:
			k.pitch(x, -62, 13, 17, ["#2f8a3e", "#38984a"] if L > 1 else ["#3f9148", "#48a052"], false)
			if L > 1:
				for s in [-1, 1]:
					g.box(Vector3(x + s * 7.4, 5, -62), Vector3(0.4, 0.8, 2.4), "#fffbe6")
					k.box(Vector3(x + s * 7.4, 2.4, -62), Vector3(0.14, 4.8, 0.14), "#59636a")
	if up.call("padel"):
		k.flat(17, -62, 9, 17, "#2b6cb0", 0.05)
		k.box(Vector3(17, 0.45, -62), Vector3(9, 0.9, 0.06), "#f4f4f2")
		for z in [-70.5, -53.5]:
			g.box(Vector3(17, 1.4, z), Vector3(9, 2.8, 0.1), "#a9d3e6")
	if up.call("bball"):
		k.flat(29, -62, 11, 17, "#b5653f", 0.05)
		k.ring(29, -62, 2, 0.14, "#ffffff", 0.07)
		for s in [-1, 1]:
			k.box(Vector3(29, 1.7, -62 + s * 8), Vector3(0.16, 3.4, 0.16), "#59636a")
			k.box(Vector3(29, 3.3, -62 + s * 7.7), Vector3(1.8, 1.1, 0.1), "#ffffff")
	if up.call("secret"):
		k.pitch(10, 88, 34, 22, ["#3d8f46", "#46a050"])
		for s in [-1, 1]:
			k.box(Vector3(10, 1.5, 88 + s * 13), Vector3(40, 3, 0.15), "#22303c")
			k.box(Vector3(10 + s * 20, 1.5, 88), Vector3(0.15, 3, 26), "#22303c")
	# Flag
	k.cyl(Vector3(-36, 5, -26), 0.08, 10, "#cfd6db")
	k.box(Vector3(-34.4, 9, -26), Vector3(3.2, 1.9, 0.06), bright)
	k.box(Vector3(-34.4, 9, -26), Vector3(3.2, 0.5, 0.08), cc[0])
	_dyn.add_child(k.commit())
	_dyn.add_child(g.commit(_glow_mat))
	var st := Stadium.new(Game.S.up, Game.S.club.c1, Game.S.club.c2)
	st.position = STADIUM_AT
	_dyn.add_child(st)


static func _parasol(k: MeshKit, x: float, z: float, c: String) -> void:
	k.cyl(Vector3(x, 1.5, z), 0.06, 2.6, "#d9d4c8")
	k.cyl(Vector3(x, 2.9, z), 1.5, 0.6, c, 0.05)
	k.cyl(Vector3(x, 1.05, z), 0.6, 0.08, "#f1ede4", 1.0, 10)


static func _bus(k: MeshKit, level: int, cc: Array) -> void:
	var length: float = [6.0, 11.0, 12.5][level]
	var h := 3.2 if level else 2.4
	var y := h / 2 + 0.4
	k.box(Vector3(-6, y, 52), Vector3(length, h, 2.5), cc[1])
	k.box(Vector3(-6, y + h * 0.2, 52), Vector3(length - 1.2, 0.9, 2.56), "#1d2a35")
	k.box(Vector3(-6, y - h / 2 + 0.55, 52), Vector3(length - 0.4, 0.34, 2.58), cc[0])
	k.box(Vector3(-6, y + h / 2 + 0.06, 52), Vector3(length - 0.6, 0.12, 2.3), cc[0])
	for sx in [-1, 1]:
		for sz in [-1.2, 1.2]:
			k.cyl(Vector3(-6 + sx * (length / 2 - 1.5), 0.5, 52 + sz), 0.5, 0.3, "#151515", 1.0, 12, Vector3(PI / 2, 0, 0))


# --- People ----------------------------------------------------------------

func spawn_people() -> void:
	for f in people.values() + staff.values():
		f.queue_free()
	people = {}
	staff = {}
	for p in Game.all_players():
		var f := Figure.new(Figure.player_look(p, Game.S.kit))
		f.speed = 2.2 + randf() * 0.8
		f.position = _spot()
		add_child(f)
		people[p.id] = f
	for s in Game.D.STAFF:
		var f := Figure.new(s.look)
		f.position = Vector3(s.x, 0, s.z)
		f.face = Vector3(8, 0, -2)
		add_child(f)
		staff[s.id] = f


func _spot() -> Vector3:
	return Vector3(randf_range(-22, 38), 0, randf_range(-21, 17))


func _process(dt: float) -> void:
	_wander -= dt
	if _wander < 0 and _train.is_empty():
		_wander = 0.7
		var f: Figure = people.values().pick_random() if people.size() else null
		if f and f.goal == Vector3.INF and not f.busy:
			f.go(_spot())
	_move_balls(dt)
	if not _train.is_empty():
		_train_tick(dt)


## Shows a training session. "result" is the list from Game.train().
func show_training(cat: String, result: Array, on_points: Callable, on_done: Callable) -> void:
	var n := result.size()
	var gk := false
	for i in n:
		var p: Dictionary = result[i].p
		var f: Figure = people[p.id]
		var at: Vector3
		match cat:
			"k":
				var a := floorf(i / 3.0) / 5 * TAU
				var c := Vector3([-10, 8, 26][i % 3], 0, -4)
				at = c + Vector3(cos(a), 0, sin(a)) * 4
				f.face = c
			"t":
				if p.pos == "GK" and not gk:
					gk = true
					at = Vector3(39.6, 0, -2)
					f.face = Vector3(22, 0, -2)
				else:
					at = Vector3(22 + (i % 2) * 1.2, 0, -10 + i * 1.1)
					f.face = Vector3(40, 0, -2)
			"d":
				var pr := i / 2
				at = Vector3(-14 + pr % 4 * 12 + (1.4 if i % 2 else -1.4), 0, -14 + pr / 4 * 9)
				f.face = at + Vector3(-3 if i % 2 else 3, 0, 0)
			_:
				var a := float(i) / n * TAU
				at = Vector3(8 + cos(a) * 11, 0, -2 + sin(a) * 11)
				f.face = Vector3(8, 0, -2)
		f.speed = maxf(5.0, f.position.distance_to(at) / 1.8)
		f.go(at)
	_train = {"cat": cat, "queue": result.duplicate(), "all": result, "t": 0.0, "next": 1.7, "ball": 1.6, "points": on_points, "done": on_done}


func _train_tick(dt: float) -> void:
	var T := _train
	T.t += dt
	if T.t > T.next and T.queue.size():
		var q: Dictionary = T.queue.pop_front()
		T.points.call(people[q.p.id].position, q)
		T.next = T.t + 2.6 / T.all.size()
	if T.t > T.ball and T.t < 5.2:
		T.ball = T.t + randf_range(0.12, 0.5)
		var fs: Array = T.all.map(func(q): return people[q.p.id])
		var i := randi() % fs.size()
		var j := i
		match T.cat:
			"k": j = (i + 3) % fs.size()
			"d": j = mini(i ^ 1, fs.size() - 1)
			"c": j = randi() % fs.size()
		if T.cat == "t":
			if T.all[i].p.pos != "GK":
				fs[i].kick = 0.3
				throw_ball(fs[i].position, Vector3(40.4, randf_range(0.4, 2.8), -2 + randf_range(-4, 4)), 0.6, 1.6)
		elif i != j:
			fs[i].kick = 0.3
			throw_ball(fs[i].position, fs[j].position, 0.5, 1.8 if T.cat == "c" else 0.4)
	if T.t > 5.8 and T.queue.is_empty():
		_train = {}
		for f in people.values():
			f.speed = 2.2 + randf() * 0.8
			f.face = Vector3.INF
		T.done.call()


func throw_ball(a: Vector3, b: Vector3, time: float, height: float) -> void:
	var m := MeshInstance3D.new()
	var s := SphereMesh.new()
	s.radius = 0.2
	s.height = 0.4
	s.radial_segments = 10
	s.rings = 6
	m.mesh = s
	add_child(m)
	_balls.append({"m": m, "a": a + Vector3.UP * 0.2, "b": b + (Vector3.UP * 0.2 if b.y == 0 else Vector3.ZERO), "t": 0.0, "d": time, "h": height})


func _move_balls(dt: float) -> void:
	for b in _balls:
		b.t += dt / b.d
		b.m.position = b.a.lerp(b.b, minf(1, b.t)) + Vector3.UP * sin(minf(1, b.t) * PI) * b.h
		if b.t >= 1:
			b.m.queue_free()
	_balls = _balls.filter(func(b): return b.t < 1)


func dust(at: Vector3, size: float) -> void:
	var p := CPUParticles3D.new()
	p.position = at + Vector3.UP
	p.amount = 40
	p.one_shot = true
	p.explosiveness = 0.7
	p.lifetime = 1.8
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	p.emission_box_extents = Vector3(size, 1, size * 0.7)
	p.direction = Vector3.UP
	p.initial_velocity_min = 2
	p.initial_velocity_max = 5
	p.gravity = Vector3(0, -2, 0)
	var s := SphereMesh.new()
	s.radius = 0.8
	s.height = 1.6
	s.radial_segments = 8
	s.rings = 4
	var m := StandardMaterial3D.new()
	m.albedo_color = Color("#d9cfb8")
	s.material = m
	p.mesh = s
	var c := Curve.new()
	c.add_point(Vector2(0, 0.5))
	c.add_point(Vector2(0.4, 1))
	c.add_point(Vector2(1, 0))
	p.scale_amount_curve = c
	add_child(p)
	p.emitting = true
	p.finished.connect(p.queue_free)


# --- Picking ---------------------------------------------------------------

## What is under a tap: {player}, {staff}, {site} or {}.
func pick(from: Vector3, dir: Vector3) -> Dictionary:
	var best := {}
	var near := 1.6
	for d in [[people, "player"], [staff, "staff"]]:
		for id in d[0]:
			var c: Vector3 = d[0][id].position + Vector3.UP * 1.2
			var dist: float = (c - from).cross(dir).length()
			if dist < near:
				near = dist
				best = {d[1]: id}
	if best:
		return best
	var close := INF
	for k in SITES:
		var s: Array = SITES[k]
		var box := AABB(Vector3(s[1] - s[3] / 2.0, 0, s[2] - s[4] / 2.0), Vector3(s[3], s[5], s[4]))
		var hit: Variant = box.intersects_ray(from, dir)
		if hit != null:
			var dd := from.distance_to(hit) + (1000.0 if s[5] < 1 else 0.0)  # buildings before pitches
			if dd < close:
				close = dd
				best = {"site": k}
	return best


# --- Time of day -----------------------------------------------------------

func set_time(slot: int, instant := false) -> void:
	var to: Dictionary = Game.D.LIGHT[str(slot)]
	var target := {"sun": Vector3(to.sun[0], to.sun[1], to.sun[2]), "sc": Color(to.sc), "si": [0.95, 0.52, 0.8, 0.3][slot], "amb": Color(to.get("hs", "#8f9cc8")), "hi": [0.32, 0.3, 0.4, 0.3][slot], "bg": Color(to.bot), "win": float(to.win)}
	if instant or _light.is_empty():
		_apply(target)
		return
	var from := _light
	var tw := create_tween()
	tw.tween_method(func(t: float):
		var m := {}
		for k in target:
			m[k] = lerp(from[k], target[k], t)
		_apply(m), 0.0, 1.0, 1.4)


func _apply(l: Dictionary) -> void:
	_light = l
	sun.look_at_from_position(l.sun, Vector3.ZERO)
	sun.light_color = l.sc
	sun.light_energy = l.si
	env.ambient_light_color = l.amb
	env.ambient_light_energy = l.hi
	env.background_color = l.bg
	_glow_mat.emission_energy_multiplier = l.win * 1.1
