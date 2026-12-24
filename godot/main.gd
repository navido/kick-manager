class_name Main
extends Node3D
## Connects the grounds, the sheet pages and the match. Handles touch and camera.

const HOME := Vector3(2, 0, 4)
const CAM_DIR := Vector3(0.62, 0.72, 0.78)

var grounds: Grounds
var cam := Camera3D.new()
var layer := CanvasLayer.new()
var root := Control.new()
var sheet := Sheet.new()
var pages: Pages
var match_screen: MatchScreen
var match_view: MatchView
var _hud: Control
var _dock: Control
var _labels := {}
var _next: Button
var _look := HOME
var _look_to := HOME
var _width := 78.0
var _width_to := 78.0
var _touches := {}
var _pinch := 0.0
var _moved := 0.0
var _busy := false


func _ready() -> void:
	add_child(cam)
	cam.far = 1500
	add_child(layer)
	layer.add_child(root)
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = UiKit.theme()
	pages = Pages.new(self)
	if Game.load_game():
		_start()
	else:
		_setup()
	var args := OS.get_cmdline_user_args()
	if OS.is_debug_build() and args.size() and args[0] == "shots":
		add_child(load("res://tests/shots.gd").new())


func _setup() -> void:
	var s := Setup.new()
	root.add_child(s)
	s.done.connect(func(club, level):
		s.queue_free()
		Game.new_game(club, level)
		Game.save_game()
		_start())


func _start() -> void:
	grounds = Grounds.new()
	add_child(grounds)
	grounds.spawn_people()
	_build_hud()
	root.add_child(sheet)
	grounds.set_time(_time(), true)
	hud()
	if not Game.S.season_res.is_empty():
		pages.season_end()


func reset() -> void:
	Game.delete_save()
	get_tree().reload_current_scene()


func _time() -> int:
	return 1 if Game.S.day >= 5 else Game.S.slot


# --- HUD -------------------------------------------------------------------

func _build_hud() -> void:
	_hud = PanelContainer.new()
	var st := UiKit.style(Color(UiKit.BG, 0.82), 18, 14, 10)
	_hud.add_theme_stylebox_override("panel", st)
	root.add_child(_hud)
	_hud.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE)
	_hud.offset_left = 10
	_hud.offset_right = -10
	_hud.offset_top = 10 + Safe.top(root)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 4)
	_hud.add_child(v)
	for r in [["day", "money"], ["sub", "pos"]]:
		var h := HBoxContainer.new()
		v.add_child(h)
		for k in r:
			var big: bool = r[0] == "day"
			var l := UiKit.label("", 19 if big else 13, UiKit.INK if big else UiKit.MUT, big, k == r[0])
			_labels[k] = l
			h.add_child(l)
	var c := HBoxContainer.new()
	v.add_child(c)
	for k in Game.CK:
		var l := UiKit.label("", 13, Color(Game.D.CAT[k].c), true)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_labels[k] = l
		c.add_child(l)
	_dock = PanelContainer.new()
	_dock.add_theme_stylebox_override("panel", UiKit.style(Color(UiKit.BG, 0.82), 22, 8, 8))
	root.add_child(_dock)
	_dock.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	_dock.offset_left = 10
	_dock.offset_right = -10
	_dock.offset_top = -76 - Safe.bottom(root)
	_dock.offset_bottom = -10 - Safe.bottom(root)
	var d := HBoxContainer.new()
	d.add_theme_constant_override("separation", 5)
	_dock.add_child(d)
	for q in [["Week", pages.calendar], ["Squad", pages.squad], ["Next", next], ["Build", pages.build], ["Club", pages.club]]:
		var act: Callable = q[1]
		var b := UiKit.button(q[0], func(): if not _busy: act.call(), "main" if q[0] == "Next" else "ghost")
		b.add_theme_font_size_override("font_size", 14)
		if q[0] == "Next":
			_next = b
			b.size_flags_stretch_ratio = 1.35
		d.add_child(b)


func hud() -> void:
	var S := Game.S
	_labels.day.text = "%s%s" % [Game.DAYS[S.day], " " + Game.SLOT_NAMES[S.slot].to_lower() if S.day < 5 else ""]
	_labels.money.text = U.money(S.money)
	_labels.sub.text = "Week %d · Season %d" % [S.week, S.season]
	_labels.pos.text = "%s · %s" % [U.ordinal(Game.position()), Game.league_name()]
	for k in Game.CK:
		_labels[k].text = "%s\n%s" % [Game.D.CAT[k].n, U.num(S.pts[k])]
	_next.text = "Next" if S.day < 5 else "Match" if S.day == 5 and not S.played else "Sunday" if S.day == 5 else "Finish"


func toast(t: String) -> void:
	var l := UiKit.label(t, 16, UiKit.INK, true)
	l.add_theme_stylebox_override("normal", UiKit.style(Color(UiKit.BG, 0.92), 16, 16, 12))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var old := root.get_node_or_null("Toast")
	if old:
		old.name = "OldToast"
		old.queue_free()
	l.name = "Toast"
	l.custom_minimum_size.x = root.size.x - 48
	root.add_child(l)
	l.set_deferred("size", Vector2(root.size.x - 48, 0))  # height follows the wrapped text
	l.position = Vector2(24, 132 + Safe.top(root))
	l.modulate.a = 0
	var tw := l.create_tween()
	tw.tween_property(l, "modulate:a", 1.0, 0.2)
	tw.tween_interval(2.4)
	tw.tween_property(l, "modulate:a", 0.0, 0.4)
	tw.tween_callback(l.queue_free)


## Text that rises from a place in the world.
func pop(at: Vector3, text: String, color: Color) -> void:
	var l := UiKit.label(text, 18, color, true, false)
	l.add_theme_constant_override("outline_size", 6)
	l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.6))
	root.add_child(l)
	root.move_child(l, 0)
	l.position = cam.unproject_position(at + Vector3.UP * 2.8) - Vector2(16, 10)
	var tw := l.create_tween()
	tw.tween_property(l, "position:y", l.position.y - 46, 0.9).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD)
	tw.parallel().tween_property(l, "modulate:a", 0.0, 0.4).set_delay(0.5)
	tw.tween_callback(l.queue_free)


# --- Game flow -------------------------------------------------------------

func next() -> void:
	var S := Game.S
	if S.day < 5:
		pages.slot()
	elif S.day == 5 and not S.played:
		pages.lineup()
	elif S.day == 5:
		Game.to_sunday()
		hud()
		pages.sunday()
	else:
		pages.sunday()


func end_slot() -> void:
	var ev := Game.end_slot()
	hud()
	grounds.set_time(_time())
	if ev:
		_busy = true
		await get_tree().create_timer(1.0).timeout
		_busy = false
		pages.event(ev)


func start_training(cat: String, intensity: int) -> void:
	sheet.close()
	_busy = true
	Game.ups.clear()
	var result := Game.train(cat, intensity)
	var ups := Game.ups.duplicate()
	_look_to = Vector3(8, 0, 2)
	_width_to = 62
	var color := Color(Game.D.CAT[cat].c)
	var total := 0
	for q in result:
		total += q.v
	grounds.show_training(cat, result, func(at, q):
		pop(at, "+%d" % q.v, color)
		if q.wish:
			grounds.people[q.p.id].cheer = 1.2, func():
		_busy = false
		hud()
		pages.training_report(cat, total, ups, result.filter(func(q): return q.p.inj > 0).map(func(q): return q.p)))


func auto_week() -> void:
	sheet.close()
	Game.ups.clear()
	var r := Game.auto_week()
	hud()
	grounds.set_time(_time())
	pages.week_report(r, Game.ups.duplicate())


func build(k: String) -> void:
	sheet.close()
	var site := Grounds.site_of(k)
	look_at_site(site)
	_busy = true
	await get_tree().create_timer(0.7).timeout
	var ok := Game.build(k)
	if ok:
		grounds.dust(grounds.site_pos(site), maxf(4, Grounds.SITES[site][3] * 0.4))
		await get_tree().create_timer(0.35).timeout
		grounds.rebuild()
		if k == "jugend":
			grounds.spawn_people()
		toast("%s: done!" % Game.D.UP[k].lv[Game.up(k) - 1][0])
		Game.save_game()
	hud()
	_busy = false


func look_at_site(key: String) -> void:
	_look_to = grounds.site_pos(key)
	_width_to = clampf(Grounds.SITES[key][3] * 1.5, 40, 170)


func start_match() -> void:
	sheet.close()
	var sim := MatchSim.new()
	match_view = MatchView.new(sim)
	match_view.position = Vector3(3000, 0, 0)
	add_child(match_view)
	match_screen = MatchScreen.new(sim, match_view, cam)
	root.add_child(match_screen)
	_hud.visible = false
	_dock.visible = false
	for c in grounds.get_children():
		if c is Node3D and not (c is DirectionalLight3D):
			c.visible = false
	grounds.set_process(false)
	match_screen.left.connect(_leave_match)


func _leave_match() -> void:
	var won: bool = match_screen.sim.h > match_screen.sim.a
	match_screen.queue_free()
	match_view.queue_free()
	match_screen = null
	match_view = null
	cam.v_offset = 0
	for c in grounds.get_children():
		if c is Node3D:
			c.visible = true
	grounds.set_process(true)
	_hud.visible = true
	_dock.visible = true
	_look_to = HOME
	_width_to = 78
	if won:
		for f in grounds.people.values():
			f.cheer = 4.0
	hud()


func new_week() -> void:
	sheet.close()
	if Game.new_week():
		pages.season_end()
	else:
		grounds.rebuild()
		toast("Week %d. Saturday against %s." % [Game.S.week, Game.opponent().n])
	grounds.set_time(_time())
	hud()


func new_season() -> void:
	sheet.close()
	Game.new_season()
	grounds.set_time(_time())
	hud()
	toast("Season %d in %s" % [Game.S.season, Game.league_name()])


# --- Camera and touch ------------------------------------------------------

func _process(dt: float) -> void:
	if match_screen or _hud == null:
		return
	var k := 1 - exp(-dt * 7)
	_look = _look.lerp(_look_to, k)
	_width = lerpf(_width, _width_to, k)
	cam.projection = Camera3D.PROJECTION_ORTHOGONAL
	cam.keep_aspect = Camera3D.KEEP_WIDTH
	cam.size = _width
	cam.position = _look + CAM_DIR.normalized() * 400
	cam.look_at(_look)


func _over_ui(p: Vector2) -> bool:
	return sheet.is_open or _hud.get_global_rect().has_point(p) or _dock.get_global_rect().has_point(p)


func _unhandled_input(e: InputEvent) -> void:
	if match_screen or _hud == null:
		return
	if e is InputEventScreenTouch:
		if e.pressed and not _over_ui(e.position):
			_touches[e.index] = e.position
			_moved = 0.0 if _touches.size() == 1 else 99.0
			_pinch = 0
		elif not e.pressed and _touches.has(e.index):
			if _touches.size() == 1 and _moved < 12 and not _busy and not sheet.is_open:
				_tap(e.position)
			_touches.erase(e.index)
			_pinch = 0
	elif e is InputEventScreenDrag and _touches.has(e.index):
		_moved += e.relative.length()
		_touches[e.index] = e.position
		if _touches.size() == 1:
			if _moved > 12:
				_pan(e.relative)
		elif _touches.size() == 2:
			var p: Array = _touches.values()
			var d: float = p[0].distance_to(p[1])
			if _pinch > 0:
				_width_to = clampf(_width_to * _pinch / maxf(1, d), 24, 190)
				_width = _width_to
			_pinch = d
			_pan(e.relative / 2)
	elif e is InputEventMouseButton and e.pressed and not sheet.is_open:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP:
			_width_to = clampf(_width_to * 0.9, 24, 190)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_width_to = clampf(_width_to * 1.1, 24, 190)


func _pan(px: Vector2) -> void:
	var unit := _width / root.size.x
	var right := cam.global_basis.x
	var up := cam.global_basis.y
	var fwd := Vector3(up.x, 0, up.z).normalized()
	var move := -right * px.x * unit + fwd * px.y * unit / CAM_DIR.normalized().y
	_look_to = (_look_to + move).clamp(Vector3(-110, 0, -170), Vector3(370, 0, 130))
	_look = _look_to


func _tap(p: Vector2) -> void:
	var hit := grounds.pick(cam.project_ray_origin(p), cam.project_ray_normal(p))
	if hit.has("player"):
		var pl := Game.find_player(hit.player)
		grounds.people[pl.id].goal = Vector3.INF
		grounds.people[pl.id].face = cam.position
		pages.player(pl)
	elif hit.has("staff"):
		for s in Game.D.STAFF:
			if s.id == hit.staff:
				pages.staff(s)
	elif hit.has("site"):
		pages.site(hit.site)
