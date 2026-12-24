class_name Setup
extends Control
## First screen: name, colours and league of the club.

signal done(club: Dictionary, level: int)

var _name := LineEdit.new()
var _stadium := LineEdit.new()
var _manager := LineEdit.new()
var _c1 := "#f2c200"
var _c2 := "#111111"
var _level := 5
var _box := VBoxContainer.new()


func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var bg := ColorRect.new()
	bg.color = UiKit.BG
	add_child(bg)
	bg.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var m := MarginContainer.new()
	m.add_theme_constant_override("margin_left", 20)
	m.add_theme_constant_override("margin_right", 20)
	m.add_theme_constant_override("margin_top", int(24 + Safe.top(self)))
	m.add_theme_constant_override("margin_bottom", int(16 + Safe.bottom(self)))
	add_child(m)
	m.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var s := ScrollContainer.new()
	s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m.add_child(s)
	_box.size_flags_horizontal = SIZE_EXPAND_FILL
	s.add_child(_box)
	for q in [[_name, "Hotham Bees"], [_stadium, "Honey Lane"], [_manager, "Alex Hartley"]]:
		q[0].text = q[1]
		q[0].max_length = 22
	_draw_page()


func _draw_page() -> void:
	for e in [_name, _stadium, _manager]:
		if e.get_parent():
			e.get_parent().remove_child(e)
	UiKit.clear(_box)
	var h := HBoxContainer.new()
	h.add_child(Crest.new(_name.text, _c1, _c2, 64))
	h.add_child(UiKit.label("Your club", 30, UiKit.INK, true))
	_box.add_child(h)
	for q in [[_name, "Club name"], [_stadium, "Stadium"], [_manager, "Your name"]]:
		_box.add_child(UiKit.head(q[1]))
		_box.add_child(q[0])
	_box.add_child(UiKit.head("First colour"))
	_box.add_child(Pages.swatches(_c1, func(c):
		_c1 = c
		_draw_page()))
	_box.add_child(UiKit.head("Second colour"))
	_box.add_child(Pages.swatches(_c2, func(c):
		_c2 = c
		_draw_page()))
	_box.add_child(UiKit.head("Start in"))
	_box.add_child(UiKit.segments(["5", "4", "3", "2", "1"], 5 - _level, func(i):
		_level = 5 - i
		_draw_page()))
	_box.add_child(UiKit.label("%s. %s" % [Game.league_name(_level), ["", "The hardest start", "Tough", "Medium", "Easier", "The classic start"][_level]], 14, UiKit.MUT))
	var b := UiKit.button("Start", func():
		var t := func(e: LineEdit, d: String): return e.text.strip_edges() if e.text.strip_edges() else d
		done.emit({"name": t.call(_name, "Hotham Bees"), "stadium": t.call(_stadium, "Honey Lane"), "manager": t.call(_manager, "Alex Hartley"), "c1": _c1, "c2": _c2, "shorts": _c2}, _level))
	b.disabled = _c1 == _c2
	_box.add_child(b)
	if _c1 == _c2:
		_box.add_child(UiKit.label("Pick two different colours.", 14, UiKit.WARN))
