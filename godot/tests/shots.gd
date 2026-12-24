extends Node
## Plays through the main screens and saves pictures. Debug builds only.
## Run: xvfb-run godot --path godot --resolution 780x1688 -- shots /absolute/output/folder 1   (part 1 or 2)

var m: Main
var dir: String
var n := 0


func _ready() -> void:
	m = get_parent()
	dir = OS.get_cmdline_user_args()[1]
	Game.R = JsRng.new(5)
	seed(5)
	_play.call_deferred()


func wait(s: float) -> void:
	await get_tree().create_timer(s).timeout


func shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%02d_%s.png" % [dir, n, name])
	print("shot ", name, " draw calls ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME))
	n += 1


func find_button(text: String, at: Node = m.root) -> Button:
	for c in at.find_children("*", "Button", true, false):
		if c.is_visible_in_tree() and c.text.begins_with(text):
			return c
	return null


func touch(p: Vector2) -> void:
	var k := Vector2(DisplayServer.window_get_size()) / m.root.size
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.position = p * k
		e.global_position = p * k
		e.pressed = down
		Input.parse_input_event(e)
		await get_tree().process_frame
		await get_tree().process_frame


func press(text: String) -> void:
	var b := find_button(text)
	if b == null:
		print("MISSING button ", text)
		return
	await touch(b.get_global_rect().get_center())


func _play() -> void:
	await wait(0.4)
	var second := OS.get_cmdline_user_args()[2] == "2"
	if second:
		n = 20
	else:
		await shot("setup")
	(m.root.get_child(0) as Setup).done.emit({"name": "Hotham Bees", "stadium": "Honey Lane", "manager": "Alex Hartley", "c1": "#f2c200", "c2": "#111111", "shorts": "#111111"}, 5)
	await wait(1.0)
	if second:
		await _matchday()
	else:
		await _week()
	print("shots done")
	get_tree().quit()


func _week() -> void:
	await shot("grounds")
	await press("Next")
	await wait(0.5)
	await shot("slot")
	m.start_training("k", 1)
	await wait(3.0)
	await shot("training")
	await wait(4.0)
	await shot("report")
	m.sheet.close()
	await wait(1.6)
	m.sheet.close()
	await wait(0.3)
	m._look_to = Main.HOME
	await touch(m.cam.unproject_position(Vector3(-50, 5, -12)))
	await wait(0.5)
	print("tap on clubhouse opens sheet: ", m.sheet.is_open)
	await shot("site")
	m.sheet.close()
	await wait(0.3)
	Game.S.money = 9000000
	for k in Game.CK: Game.S.pts[k] = 9000
	await m.build("gym")
	await wait(0.4)
	await shot("built")
	m.pages.squad()
	await wait(0.5)
	await shot("squad")
	m.pages.player(Game.S.players[8])
	await wait(0.4)
	await shot("player")
	m.pages.build()
	await wait(0.4)
	await shot("build")


func _matchday() -> void:
	m.auto_week()
	await wait(0.3)
	m.sheet.close()
	await wait(0.3)
	m.pages.lineup()
	await wait(0.5)
	await shot("lineup")
	m.start_match()
	await wait(0.8)
	await press("Kick-off")
	await wait(4)
	await shot("match")
	m.match_screen._speed = 4
	for i in 60:
		await wait(0.2)
		if not m.match_screen.sim.dec.is_empty():
			break
	await wait(1.2)
	await shot("moment")
	m.match_screen._decide("shot")
	await wait(0.6)
	await shot("after_shot")
	var s := m.match_screen
	s._run = false
	s.sim.skip_to_end()
	s._refresh()
	s._page()
	await wait(0.3)
	await shot("result")
	s.left.emit()
	await wait(0.5)
	for k in Game.D.UP: Game.S.up[k] = Game.D.UP[k].lv.size()
	m.grounds.rebuild()
	m.grounds.set_time(2, true)
	m._width_to = 130
	await wait(1.0)
	await shot("full_evening")
	m.grounds.set_time(1, true)
	m.look_at_site("stadium")
	await wait(1.5)
	await shot("stadium")
	m.pages.league()
	await wait(0.5)
	await shot("league")
