class_name MatchScreen
extends Control
## Scoreboard, key moments and controls on top of the 3D match.

signal left

const STEP := 0.65  # seconds for one minute at speed 1

var sim: MatchSim
var view: MatchView
var cam: Camera3D
var _run := false
var _speed := 2
var _acc := 0.0
var _tab := 0
var _sub_out := -1  # -1: closed, -2: choose who goes off, 0 to 10: that player goes off
var _next_jitter := 0.0
var _clock := 0.0
var _focus := Vector3.ZERO
var _zoom := 58.0
var _score := Label.new()
var _min := Label.new()
var _scorers: Array[Label] = []
var _chips := {}
var _body := VBoxContainer.new()
var _panel := PanelContainer.new()
var _banner := Label.new()
var _odds := {}
var _bar: ProgressBar
var _ticker: VBoxContainer
var _ticks := 0
var _play: Button


func _init(s: MatchSim, v: MatchView, c: Camera3D) -> void:
	sim = s
	view = v
	cam = c
	mouse_filter = MOUSE_FILTER_IGNORE


func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var S := Game.S
	var us := {"n": Game.club_name(), "c1": S.kit.c1, "c2": S.kit.c2}
	var teams: Array = [us, sim.opp] if Game.home() else [sim.opp, us]
	var top := PanelContainer.new()
	var st := UiKit.style(Color(UiKit.BG, 0.88), 0, 12, 10)
	st.content_margin_top = 10 + Safe.top(self)
	top.add_theme_stylebox_override("panel", st)
	add_child(top)
	top.set_anchors_and_offsets_preset(PRESET_TOP_WIDE)
	var tv := VBoxContainer.new()
	top.add_child(tv)
	var h := HBoxContainer.new()
	tv.add_child(h)
	for i in 2:
		var side := HBoxContainer.new()
		side.size_flags_horizontal = SIZE_EXPAND_FILL
		side.size_flags_stretch_ratio = 1
		var crest := Crest.new(teams[i].n, teams[i].c1, teams[i].c2, 34)
		var box := VBoxContainer.new()
		box.size_flags_horizontal = SIZE_EXPAND_FILL
		box.add_theme_constant_override("separation", 0)
		var n := UiKit.label(teams[i].n, 14, UiKit.INK, true)
		var g := UiKit.label("", 12, UiKit.MUT)
		_scorers.append(g)
		box.add_child(n)
		box.add_child(g)
		if i:
			n.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			g.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			side.add_child(box)
			side.add_child(crest)
		else:
			side.add_child(crest)
			side.add_child(box)
		h.add_child(side)
		if i == 0:
			var mid := VBoxContainer.new()
			mid.custom_minimum_size.x = 86
			mid.add_theme_constant_override("separation", -4)
			for l in [_score, _min]:
				l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
				mid.add_child(l)
			_score.add_theme_font_override("font", UiKit.COND)
			_score.add_theme_font_size_override("font_size", 36)
			_min.add_theme_font_size_override("font_size", 13)
			_min.add_theme_color_override("font_color", UiKit.OK)
			h.add_child(mid)
	var pts := HBoxContainer.new()
	tv.add_child(pts)
	for k in Game.CK + ["f"]:
		var name: String = Game.D.CAT[k].n if k != "f" else "Errors"
		var color := Color(Game.D.CAT[k].c) if k != "f" else UiKit.ACC
		var b := VBoxContainer.new()
		b.size_flags_horizontal = SIZE_EXPAND_FILL
		b.add_theme_constant_override("separation", -3)
		var l1 := UiKit.label(name, 11, UiKit.MUT, false, false)
		var l2 := UiKit.label("0", 17, color, true, false)
		for l in [l1, l2]:
			l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			b.add_child(l)
		pts.add_child(b)
		_chips[k] = l2
	_panel.add_theme_stylebox_override("panel", UiKit.style(UiKit.PAN, 0, 14, 12))
	add_child(_panel)
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_panel.add_child(sc)
	_body.size_flags_horizontal = SIZE_EXPAND_FILL
	sc.add_child(_body)
	_banner.add_theme_font_override("font", UiKit.COND)
	_banner.add_theme_font_size_override("font_size", 76)
	_banner.add_theme_constant_override("outline_size", 14)
	_banner.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.7))
	_banner.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_banner.mouse_filter = MOUSE_FILTER_IGNORE
	_banner.modulate.a = 0
	add_child(_banner)
	resized.connect(_layout)
	_layout()
	sim.goal_scored.connect(_goal)
	_refresh()
	_page()


func _layout() -> void:
	var y := roundf(size.y * 0.55)
	_panel.position = Vector2(0, y)
	_panel.size = Vector2(size.x, size.y - y)
	(_panel.get_theme_stylebox("panel") as StyleBoxFlat).content_margin_bottom = 8 + Safe.bottom(self)
	_banner.position = Vector2(0, size.y * 0.27)
	_banner.size.x = size.x


func _goal(mine: bool, _n: String) -> void:
	if sim.skipping:
		return
	_banner.text = "GOAL!" if mine else "Conceded"
	_banner.add_theme_color_override("font_color", UiKit.WARN if mine else UiKit.MUT)
	_banner.pivot_offset = _banner.size / 2
	_banner.scale = Vector2.ONE * 0.4
	var t := create_tween()
	t.tween_property(_banner, "modulate:a", 1.0, 0.1)
	t.parallel().tween_property(_banner, "scale", Vector2.ONE, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	t.tween_interval(1.3)
	t.tween_property(_banner, "modulate:a", 0.0, 0.4)
	if mine:
		Input.vibrate_handheld(60)
		_confetti()


func _confetti() -> void:
	var p := CPUParticles2D.new()
	p.position = Vector2(size.x / 2, size.y * 0.12)
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(size.x / 2, 4)
	p.amount = 80
	p.one_shot = true
	p.explosiveness = 0.6
	p.lifetime = 2.2
	p.gravity = Vector2(0, 170)
	p.spread = 60
	p.direction = Vector2.DOWN
	p.initial_velocity_max = 110
	p.angular_velocity_max = 400
	p.scale_amount_min = 4
	p.scale_amount_max = 9
	var g := Gradient.new()
	g.set_color(0, Color(Game.S.kit.c1))
	g.set_color(1, Color(Game.S.kit.c2))
	g.add_point(0.5, UiKit.WARN)
	p.color_initial_ramp = g
	add_child(p)
	move_child(p, 0)
	p.emitting = true
	p.finished.connect(p.queue_free)


func _process(dt: float) -> void:
	_clock += dt
	view.speed = _speed
	if _run:
		_acc += dt * _speed
		while _acc >= STEP and _run:
			_acc -= STEP
			sim.step()
			_after_step()
	if not sim.dec.is_empty():
		sim.dec.left -= dt
		_bar.value = sim.dec.left
		if _clock > _next_jitter:
			_next_jitter = _clock + randf_range(0.55, 0.8)
			sim.jitter_decision(_clock)
			_show_odds()
		if sim.dec.left <= 0:
			_decide("")
	# Camera follows the ball
	var hot := not sim.dec.is_empty()
	var to := view.player_pos(sim.dec.i) if hot else view.ball.position
	to = Vector3(clampf(to.x, -30, 30), 0, to.z * 0.35)
	_focus = _focus.lerp(to, 1 - exp(-dt * 2.2))
	_zoom = lerpf(_zoom, 44.0 if hot else 58.0, 1 - exp(-dt * 2))
	var at := view.position + _focus
	cam.projection = Camera3D.PROJECTION_PERSPECTIVE
	cam.keep_aspect = Camera3D.KEEP_WIDTH
	cam.fov = 44
	cam.position = at + Vector3(0, 0.82, 0.62).normalized() * _zoom
	cam.look_at(at)
	cam.v_offset = -_zoom * 0.09  # the panel covers the lower part of the screen


func _after_step() -> void:
	_refresh()
	if not sim.dec.is_empty() or sim.half_time or sim.done:
		_acc = 0
		_page()
	else:
		_controls_state()


func _refresh() -> void:
	_score.text = "%d : %d" % ([sim.h, sim.a] if Game.home() else [sim.a, sim.h])
	_min.text = "Full time" if sim.done else "Half time" if sim.half_time else "%d'" % sim.minute if sim.minute else "Kick-off"
	for i in 2:
		var s := i if Game.home() else 1 - i
		_scorers[i].text = ", ".join(sim.goals.filter(func(g): return g.s == s).map(func(g): return (U.last_name(g.n) + " " if g.n else "") + "%d'" % g.m))
	for k in _chips:
		_chips[k].text = ("−" if k == "f" and sim.sum.f else "") + str(sim.sum[k])
	if _tab == 0 and _ticker:
		_fill_ticker()


func _page() -> void:
	UiKit.clear(_body)
	_ticker = null
	_odds = {}
	(_body.get_parent() as ScrollContainer).scroll_vertical = 0
	if not sim.dec.is_empty():
		_decision_page()
	elif sim.done:
		_result_page()
	elif sim.half_time:
		_body.add_child(UiKit.label("Half time", 22, UiKit.INK, true))
		_body.add_child(UiKit.label("What do you say in the dressing room?", 15, UiKit.MUT))
		for i in 3:
			_body.add_child(UiKit.row(str(i + 1), UiKit.PAN3, ["Praise", "Get loud", "Stay calm"][i], ["Chemistry goes up, energy +12", "The team starts strong, energy +12", "Energy +18"][i], "", func():
				sim.half_time_talk(i)
				_run = true
				_refresh()
				_page()))
	elif _sub_out != -1:
		_sub_page()
	else:
		_control_page()


func _decision_page() -> void:
	var d := sim.dec
	_body.add_child(UiKit.label("%s is on the ball" % sim.xi[d.i].p.name, 19, UiKit.INK, true))
	_body.add_child(UiKit.label("Key moment %d of 4 · the odds change while you think" % sim.dec_n, 13, UiKit.MUT))
	_bar = ProgressBar.new()
	_bar.max_value = 15
	_bar.step = 0.01
	_bar.show_percentage = false
	_bar.custom_minimum_size.y = 5
	_bar.add_theme_stylebox_override("background", UiKit.style(UiKit.PAN3, 3, 0, 0))
	_bar.add_theme_stylebox_override("fill", UiKit.style(UiKit.WARN, 3, 0, 0))
	_body.add_child(_bar)
	var g := GridContainer.new()
	g.columns = 2
	g.add_theme_constant_override("h_separation", 8)
	g.add_theme_constant_override("v_separation", 8)
	_body.add_child(g)
	for o in d.opts:
		var r := UiKit.row("", UiKit.PAN3, o.n, o.d, "", _decide.bind(o.k))
		r.custom_minimum_size.y = 88
		var l := UiKit.label("", 15, UiKit.OK, true)
		r.get_child(1).get_child(0).get_child(0).add_child(l)
		_odds[o.k] = l
		g.add_child(r)
	_show_odds()


func _show_odds() -> void:
	for o in sim.dec.get("opts", []):
		var l: Label = _odds.get(o.k)
		if l:
			l.text = "safe" if o.k == "hold" else "xG %.2f" % o.x if o.k == "shot" else "%d %% · xG %.2f" % [roundi(o.p * 100), o.x]
			l.add_theme_color_override("font_color", UiKit.WARN if o.hot > _clock else UiKit.OK)


func _decide(k: String) -> void:
	sim.resolve_decision(k)
	_refresh()
	_page()


func _control_page() -> void:
	var h := HBoxContainer.new()
	_body.add_child(h)
	_play = UiKit.button("Pause" if _run else "Continue" if sim.minute else "Kick-off", func():
		_run = not _run
		_page(), "ghost" if _run else "main")
	_play.size_flags_stretch_ratio = 1.4
	h.add_child(_play)
	var speeds := [1, 2, 4]
	var sp := UiKit.segments(["1x", "2x", "4x"], speeds.find(_speed), func(i):
		_speed = speeds[i]
		_page(), 50)
	sp.size_flags_horizontal = SIZE_EXPAND_FILL
	h.add_child(sp)
	var end := UiKit.button("End", func():
		_run = false
		sim.skip_to_end()
		sim.path.clear()
		_refresh()
		_page(), "ghost")
	end.size_flags_stretch_ratio = 0.5
	h.add_child(end)
	_body.add_child(UiKit.segments(["Defend", "Balance", "Attack"], sim.tac, func(i):
		sim.tac = i
		_page()))
	var shouts := UiKit.segments(Game.D.CMDS.map(func(c): return "Bus" if c.k == "park" else c.n), -1, func(i):
		sim.shout(Game.D.CMDS[i].k)
		_refresh()
		_controls_state(), 38, 13)
	shouts.name = "Shouts"
	_body.add_child(shouts)
	_body.add_child(UiKit.button("Substitution (%d of 3 left)" % (3 - sim.subs), func():
		_sub_out = -2
		_run = false
		_page(), "ghost", 40))
	(_body.get_child(-1) as Button).disabled = sim.subs >= 3
	_body.add_child(UiKit.segments(["Ticker", "Line-up", "Stats"], _tab, func(i):
		_tab = i
		_page()))
	_tab_content()
	_controls_state()


func _controls_state() -> void:
	var s: HBoxContainer = _body.get_node_or_null("Shouts")
	if s:
		for i in s.get_child_count():
			var k: String = Game.D.CMDS[i].k
			var b: Button = s.get_child(i)
			var on := sim.cmd == k
			b.disabled = not on and not sim.can_shout(k)
			UiKit.paint(b, UiKit.WARN if on else UiKit.PAN2, UiKit.BG if on else UiKit.MUT, 14, 2, 4)
	if _tab > 0 and sim.minute != _ticks and s:
		_ticks = sim.minute
		if sim.minute % 5 == 0:
			_page()


func _tab_content() -> void:
	match _tab:
		0:
			_ticker = VBoxContainer.new()
			_ticker.add_theme_constant_override("separation", 4)
			_body.add_child(_ticker)
			_fill_ticker()
		1:
			for s in sim.xi + sim.outs:
				_body.add_child(_player_row(s, Callable()))
		2: _stats()


func _fill_ticker() -> void:
	UiKit.clear(_ticker)
	for l in sim.log.slice(0, 12):
		_ticker.add_child(UiKit.label("%d'  %s" % [l[0], l[1]], 14, [UiKit.MUT, UiKit.INK, UiKit.ACC][l[2]], l[2] == 1))


func _player_row(s: Dictionary, cb: Callable) -> Control:
	var r := sim.rating(s) if sim.minute else 0.0
	var off: bool = sim.outs.has(s)
	return UiKit.row("off" if off else sim.pos_of[s.sl], UiKit.PAN3, s.p.name + (" (%d)" % s.g if s.g else ""), "sent off" if s.red else "Energy %d %%%s" % [roundi(s.e), " · yellow card" if s.yel else ""], "%.1f" % r if r else "", cb, true, UiKit.rating_color(r))


func _stats() -> void:
	var o := [0, 1] if Game.home() else [1, 0]
	var share := roundi(100.0 * (sim.touches[0] + 1) / (sim.touches[0] + sim.touches[1] + 2))
	var rows := [["Possession", [share, 100 - share], "%d %%"], ["Expected goals", sim.xg, "%.2f"], ["Shots", sim.shots, "%d"]]
	_body.add_child(Momentum.new(sim))
	for r in rows:
		var h := HBoxContainer.new()
		var a := UiKit.label(r[2] % r[1][o[0]], 17, UiKit.INK, true)
		var m := UiKit.label(r[0], 14, UiKit.MUT)
		var b := UiKit.label(r[2] % r[1][o[1]], 17, UiKit.INK, true)
		m.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		for l in [a, m, b]:
			h.add_child(l)
		_body.add_child(h)


func _sub_page() -> void:
	var out := _sub_out
	_body.add_child(UiKit.label("Who goes off?" if out == -2 else "Who comes on for %s?" % sim.xi[out].p.name, 19, UiKit.INK, true))
	_body.add_child(UiKit.button("Cancel", func():
		_sub_out = -1
		_page(), "ghost", 40))
	if out == -2:
		for i in 11:
			if not sim.xi[i].red:
				_body.add_child(_player_row(sim.xi[i], func():
					_sub_out = i
					_page()))
	else:
		for p in sim.bench():
			_body.add_child(UiKit.row(p.pos, UiKit.PAN3, p.name, "Fitness %d" % roundi(p.fit), str(Game.overall(p)), func():
				sim.substitute(out, p.id)
				_sub_out = -1
				_run = true
				_refresh()
				_page()))


func _result_page() -> void:
	var r := sim.result
	var word := "Win" if sim.h > sim.a else "Defeat" if sim.h < sim.a else "Draw"
	_body.add_child(UiKit.row("%.1f" % r.note, UiKit.rating_color(r.note), word, "Match rating · points mix fits %d %%" % roundi(r.fit * 100)))
	_body.add_child(UiKit.head("Points for the grounds"))
	var h := HBoxContainer.new()
	_body.add_child(h)
	for k in Game.CK:
		var l := UiKit.label("%s\n+%d" % [Game.D.CAT[k].n, r.pay[k]], 15, Color(Game.D.CAT[k].c), true)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		h.add_child(l)
	_body.add_child(UiKit.row("%.1f" % r.best.rt, UiKit.rating_color(r.best.rt), r.best.p.name, "Player of the match"))
	if r.income:
		_body.add_child(UiKit.row("£", UiKit.OK, "Tickets", "%s fans in the ground" % U.num(Game.stadium_crowd()), "+" + U.money(r.income)))
	_body.add_child(UiKit.button("Back to the grounds", func(): left.emit()))
	_body.add_child(UiKit.head("Stats"))
	_stats()


class Momentum extends Control:
	var sim: MatchSim

	func _init(s: MatchSim) -> void:
		sim = s
		custom_minimum_size.y = 56
		mouse_filter = MOUSE_FILTER_IGNORE

	func _draw() -> void:
		var w := size.x / 90.0
		var mid := size.y / 2
		draw_line(Vector2(0, mid), Vector2(size.x, mid), UiKit.PAN3, 1)
		for i in sim.mom.size():
			var v: float = sim.mom[i]
			var up := v >= 0
			var len := absf(v) * mid * 0.9 + 0.5
			draw_rect(Rect2(i * w, mid - len if up == Game.home() else mid, w * 0.75, len), UiKit.OK if up else Color("#8a93a6"))
		for g in sim.goals:
			draw_circle(Vector2(minf(89, g.m) * w, 4 if (g.s == 0) == Game.home() else size.y - 4), 3.5, Color.WHITE)
