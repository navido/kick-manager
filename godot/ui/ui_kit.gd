class_name UiKit
## Colours, fonts and small building blocks for the interface.

const FONT := preload("res://fonts/barlow-latin-500-normal.woff2")
const BOLD := preload("res://fonts/barlow-latin-700-normal.woff2")
const COND := preload("res://fonts/barlow-condensed-latin-700-normal.woff2")
const BG := Color("#0b0d0c")
const PAN := Color("#15191a")
const PAN2 := Color("#1e2324")
const PAN3 := Color("#2b3233")
const INK := Color("#f3f5f4")
const MUT := Color("#a3aca7")
const OK := Color("#21d07a")
const ACC := Color("#ff6b5e")
const WARN := Color("#ffc43a")


static func style(c: Color, r := 14, px := 12, py := 8) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = c
	s.set_corner_radius_all(r)
	s.content_margin_left = px
	s.content_margin_right = px
	s.content_margin_top = py
	s.content_margin_bottom = py
	return s


static func theme() -> Theme:
	var t := Theme.new()
	t.default_font = FONT
	t.default_font_size = 15
	t.set_color("font_color", "Label", INK)
	t.set_constant("separation", "VBoxContainer", 8)
	t.set_constant("separation", "HBoxContainer", 8)
	t.set_stylebox("normal", "LineEdit", style(PAN2, 12, 14, 12))
	t.set_stylebox("focus", "LineEdit", style(PAN3, 12, 14, 12))
	t.set_color("font_color", "LineEdit", INK)
	for n in ["scroll", "grabber", "grabber_highlight", "grabber_pressed"]:
		t.set_stylebox(n, "VScrollBar", StyleBoxEmpty.new())
	return t


static func label(text: String, size := 15, color := INK, bold := false, wrap := true) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	if bold:
		l.add_theme_font_override("font", BOLD)
	if wrap:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


static func head(text: String) -> Label:
	var l := label(text, 13, MUT, true)
	l.custom_minimum_size.y = 26
	l.vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM
	return l


static func paint(b: Button, bg: Color, fg: Color, r := 14, px := 12, py := 8) -> void:
	b.add_theme_stylebox_override("normal", style(bg, r, px, py))
	b.add_theme_stylebox_override("hover", style(bg.lightened(0.05), r, px, py))
	b.add_theme_stylebox_override("pressed", style(bg.darkened(0.18), r, px, py))
	b.add_theme_stylebox_override("hover_pressed", style(bg.darkened(0.18), r, px, py))
	b.add_theme_stylebox_override("disabled", style(Color(bg, bg.a * 0.45), r, px, py))
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	for n in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_hover_pressed_color"]:
		b.add_theme_color_override(n, fg)
	b.add_theme_color_override("font_disabled_color", Color(fg, 0.45))


## kind: "main" green, "ghost" grey, "warn" red text
static func button(text: String, cb: Callable, kind := "main", h := 50) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size.y = h
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.clip_text = true
	b.add_theme_font_override("font", BOLD)
	b.add_theme_font_size_override("font_size", 16 if h >= 44 else 14)
	paint(b, OK if kind == "main" else PAN3, Color("#06130c") if kind == "main" else ACC if kind == "warn" else INK, 14, 8, 6)
	b.pressed.connect(cb)
	return b


## A list entry with a coloured chip, title, small text and a value on the right.
static func row(chip: String, color: Variant, title: String, sub := "", right := "", cb := Callable(), enabled := true, right_color := INK) -> Control:
	var m := MarginContainer.new()
	m.mouse_filter = Control.MOUSE_FILTER_PASS
	m.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	if cb.is_valid():
		var b := Button.new()
		b.mouse_filter = Control.MOUSE_FILTER_PASS
		b.disabled = not enabled
		paint(b, PAN2, INK)
		b.pressed.connect(cb)
		m.add_child(b)
	else:
		var p := Panel.new()
		p.add_theme_stylebox_override("panel", style(PAN2))
		p.mouse_filter = Control.MOUSE_FILTER_IGNORE
		m.add_child(p)
	var pad := MarginContainer.new()
	pad.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for s in ["left", "right"]:
		pad.add_theme_constant_override("margin_" + s, 10)
	for s in ["top", "bottom"]:
		pad.add_theme_constant_override("margin_" + s, 8)
	m.add_child(pad)
	var h := HBoxContainer.new()
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_theme_constant_override("separation", 10)
	h.custom_minimum_size.y = 34
	pad.add_child(h)
	if chip:
		var c := label(chip, 15, Color("#111413") if Color(color).get_luminance() > 0.35 else INK, true, false)
		c.custom_minimum_size = Vector2(34, 34)
		c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		c.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		c.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		c.add_theme_stylebox_override("normal", style(Color(color), 10, 4, 2))
		h.add_child(c)
	var v := VBoxContainer.new()
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	v.add_theme_constant_override("separation", 0)
	h.add_child(v)
	v.add_child(label(title, 15, INK, true))
	if sub:
		v.add_child(label(sub, 13, MUT))
	if right:
		var r := label(right, 15, right_color, true, false)
		r.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		r.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		h.add_child(r)
	if not enabled:
		pad.modulate.a = 0.5
	return m


## Buttons side by side, one is active. cb gets the index.
static func segments(names: Array, active: int, cb: Callable, h := 38, size := 14) -> HBoxContainer:
	var b := HBoxContainer.new()
	b.add_theme_constant_override("separation", 4)
	for i in names.size():
		var x := button(str(names[i]), cb.bind(i), "ghost", h)
		x.add_theme_font_size_override("font_size", size)
		if i == active:
			paint(x, INK, BG, 14, 4, 4)
		else:
			paint(x, PAN2, MUT, 14, 4, 4)
		b.add_child(x)
	return b


static func bar(name: String, value: float, top: float, color: Variant, text := "") -> HBoxContainer:
	var h := HBoxContainer.new()
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var n := label(name, 13, MUT, false, false)
	n.custom_minimum_size.x = 78
	h.add_child(n)
	var p := ProgressBar.new()
	p.max_value = top
	p.step = 0.01
	p.value = value
	p.show_percentage = false
	p.custom_minimum_size.y = 8
	p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_theme_stylebox_override("background", style(PAN3, 4, 0, 0))
	p.add_theme_stylebox_override("fill", style(Color(color), 4, 0, 0))
	h.add_child(p)
	var v := label(text if text else str(roundi(value)), 14, INK, true, false)
	v.custom_minimum_size.x = 34
	v.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	h.add_child(v)
	return h


static func rating_color(r: float) -> Color:
	return Color("#21d07a") if r >= 8 else Color("#8fd36a") if r >= 7 else WARN if r >= 6 else ACC


static func clear(n: Node) -> void:
	for c in n.get_children():
		n.remove_child(c)
		c.queue_free()
