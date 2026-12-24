class_name MatchView
extends Node3D
## 3D view of a match. Reads a MatchSim and moves 22 players and the ball. Has no effect on the result.

const HX := 43.0
const HZ := 29.0

var sim: MatchSim
var speed := 1.0
var ball := MeshInstance3D.new()
var _form: Array
var _pp: Array = [[], []]
var _off: Array = [[], []]
var _figs: Array = [[], []]
var _shown: Array = []  # player ids of our figures, to notice subs
var _b := Vector2(0.5, 0.5)
var _t := Vector2(0.5, 0.5)
var _hop := 0.0
var _wait := 0.0
var _clock := 0.0
var _cheer := 0.0
var _cheer_side := 0
var _marks: Array[MeshInstance3D] = []
var _stadium: Stadium
var _ring := MeshInstance3D.new()
var _kit := {}
var _opp_kit := {}


func _init(s: MatchSim) -> void:
	sim = s
	_form = Game.D.FORMS[Game.S.form]
	var S := Game.S
	_kit = S.kit
	var clash := Color(sim.opp.c1).to_html() == Color(_kit.c1).to_html() or _dist(sim.opp.c1, _kit.c1) < 0.43
	_opp_kit = {"c1": sim.opp.c2 if clash else sim.opp.c1, "c2": sim.opp.c1 if clash else sim.opp.c2, "pat": ["plain", "stripes", "hoops", "halves", "sash"][sim.opp.n.length() % 5]}
	_opp_kit.sh = _opp_kit.c2
	if _dist(_opp_kit.c1, _kit.c1) < 0.43:  # both of their colours look like ours
		_opp_kit.merge({"c1": "#f4f4f2", "c2": "#1b2229", "sh": "#1b2229"}, true)
	var up: Dictionary = S.up
	var c := [S.club.c1, S.club.c2]
	var fill := float(Game.stadium_crowd()) / Game.stadium_capacity()
	if not Game.home():
		up = {"st_main": clampi(5 - S.lvl, 0, 2), "st_back": clampi(4 - S.lvl, 0, 2), "st_west": 1 if S.lvl < 5 else 0, "st_wall": 1 if S.lvl < 4 else 0, "stadlights": 1}
		c = [sim.opp.c1, sim.opp.c2]
		fill = 0.7
	_stadium = Stadium.new(up, c[0], c[1], fill)
	add_child(_stadium)
	var k := MeshKit.new()
	k.flat(0, 0, 700, 700, "#5f9a48", -0.05)
	add_child(k.commit())
	var bm := SphereMesh.new()
	bm.radius = 0.38
	bm.height = 0.76
	bm.radial_segments = 14
	bm.rings = 8
	ball.mesh = bm
	add_child(ball)
	var tm := TorusMesh.new()
	tm.inner_radius = 0.95
	tm.outer_radius = 1.2
	tm.ring_segments = 4
	tm.rings = 24
	var rm := StandardMaterial3D.new()
	rm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	rm.albedo_color = Color.WHITE
	tm.material = rm
	_ring.mesh = tm
	_ring.scale.y = 0.2
	add_child(_ring)
	for col in ["#ff4b3e", "#5fd0ff", "#ffc43a"]:
		var m := MeshInstance3D.new()
		var b := BoxMesh.new()
		b.size = Vector3(0.35, 0.04, 1)
		var mat := StandardMaterial3D.new()
		mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mat.albedo_color = Color(col)
		b.material = mat
		m.mesh = b
		m.visible = false
		add_child(m)
		_marks.append(m)
	for side in 2:
		for i in 11:
			var f: Array = _form[i]
			_pp[side].append(Vector2(1 - f[0] if side else f[0], f[1]))
			_off[side].append({"d": Vector2.ZERO, "u": 0.0})
			_figs[side].append(null)
	_shown.resize(11)
	for i in 11:
		var look := {"shirt": "#d6e04a", "shorts": "#1b2229", "socks": "#d6e04a"} if i == 0 else {"shirt": _opp_kit.c1, "shirt2": _opp_kit.c2, "pat": _opp_kit.pat, "shorts": _opp_kit.sh, "socks": _opp_kit.c1}
		look.merge({"skin": Game.D.SKIN[(i * 5 + sim.opp.n.length()) % 6], "hair": Game.D.HAIR[(i * 3) % 7], "hs": i % 4})
		_figs[1][i] = _add_figure(look)
	_sync_squad()
	sim.goal_scored.connect(_on_goal)


static func _dist(a: String, b: String) -> float:
	var x := Color(a)
	var y := Color(b)
	return Vector3(x.r - y.r, x.g - y.g, x.b - y.b).length()


func _add_figure(look: Dictionary) -> Figure:
	var f := Figure.new(look)
	f.set_process(false)
	f.scale = Vector3.ONE * 1.55  # larger than life, so a phone screen shows them well
	add_child(f)
	return f


func _sync_squad() -> void:
	for i in 11:
		var p: Dictionary = sim.xi[i].p
		if _shown[i] != p.id:
			if _figs[0][i]:
				_figs[0][i].queue_free()
			_figs[0][i] = _add_figure(Figure.player_look(p, _kit))
			_shown[i] = p.id
		_figs[0][i].visible = not sim.xi[i].red


func world(p: Vector2) -> Vector3:
	var x := 1 - p.x if sim.minute > 45 or (sim.minute == 45 and not sim.half_time) else p.x
	return Vector3((x - 0.5) * 2 * HX, 0, (p.y - 0.5) * 2 * HZ)


func player_pos(i: int) -> Vector3:
	return _figs[0][i].position


func _on_goal(mine: bool, _n: String) -> void:
	_cheer = 2.4
	_cheer_side = 0 if mine else 1


func _process(dt: float) -> void:
	_clock += dt
	_sync_squad()
	var fast := maxf(1, speed)
	if sim.path.size():
		_wait += dt * fast
		var per := 0.12 if sim.path.size() > 4 else 0.21
		while _wait >= per and sim.path.size():
			_wait -= per
			var n: Array = sim.path.pop_front()
			var to := Vector2(n[0], n[1])
			_hop = 1.0 if to.distance_to(_t) > 0.28 else 0.0
			_t = to
	else:
		_wait = 0
	_b = _b.lerp(_t, 1 - exp(-dt * 7 * maxf(1, speed * 0.7)))
	_move_players(dt * maxf(1, speed * 0.8), dt)
	var bw := world(_b)
	ball.position = bw + Vector3.UP * (0.4 + _hop * minf(4, _b.distance_to(_t) * 14))
	ball.rotate_x(dt * 9)
	_cheer = maxf(0, _cheer - dt)
	_stadium.set_cheer(0.55 if _cheer > 0 and (_cheer_side == 0) == Game.home() else 0.05)
	_show_marks()


## Same shape rules as moveP() in i_mview.js.
func _move_players(dt: float, real: float) -> void:
	for side in 2:
		var bp := 1 - _b.x if side else _b.x
		var att := sim.side == side
		var shift := (bp - 0.45) * 0.5 + (0.05 if att else -0.05)
		var near := -1
		var nd := 9.0
		for i in range(1, 11):
			if side == 0 and sim.xi[i].red:
				continue
			var d: float = _pp[side][i].distance_squared_to(_b)
			if d < nd:
				nd = d
				near = i
		for i in 11:
			var o: Dictionary = _off[side][i]
			if _clock > o.u:
				o.d = Vector2(randf_range(-0.03, 0.03) + (0.04 + randf() * 0.08 if att and i > 4 else 0.0), randf_range(-0.07, 0.07))
				o.u = _clock + 0.9 + randf() * 2.2
			var f := Vector2(_form[i][0], _form[i][1])
			var q: Vector2
			if i == 0:
				q = Vector2(0.03 + maxf(0, bp - 0.5) * 0.08, 0.5 + (_b.y - 0.5) * 0.3)
			else:
				q = Vector2(f.x + shift * (0.85 if i < 5 else 1.0) + o.d.x, f.y + (_b.y - f.y) * (0.12 if att else 0.28) + o.d.y)
				if i == near:
					q = q.lerp(Vector2(bp, _b.y), 1.0 if att else 0.85)
			q = q.clamp(Vector2(0.02, 0.05), Vector2(0.97, 0.95))
			if side:
				q.x = 1 - q.x
			var sp := 2.6
			if side == 0:
				sp = (1.8 + sim.xi[i].p.a.k / 20.0 * 1.4) * (0.55 + 0.45 * sim.xi[i].e / 100.0)
			if i == near:
				sp *= 2.2
			_pp[side][i] = _pp[side][i].lerp(q, 1 - exp(-sp * dt))
			var fig: Figure = _figs[side][i]
			var old := fig.position
			var now := world(_pp[side][i])
			var v := (now - old) / maxf(real, 0.001)
			v.y = 0
			fig.position = now
			fig.face = ball.position
			fig.cheer = _cheer if side == _cheer_side else 0.0
			fig.animate(v.limit_length(9), real)
			if i == near and att:
				_ring.position = now + Vector3.UP * 0.12


func _show_marks() -> void:
	for m in _marks:
		m.visible = not sim.dec.is_empty()
	if sim.dec.is_empty():
		return
	var from := player_pos(sim.dec.i)
	var g := world(Vector2(1, 0.5))
	var to := [g, player_pos(sim.dec.st), player_pos(sim.dec.hd)]
	for i in 3:
		var d: Vector3 = to[i] - from
		d.y = 0
		_marks[i].position = from + d / 2 + Vector3.UP * (0.1 + i * 0.02)
		_marks[i].rotation.y = atan2(d.x, d.z)
		_marks[i].scale.z = maxf(0.1, d.length())
