class_name Crest
extends Control
## Club badge: shield in two colours with the initials.

var _t: String
var _a: Color
var _b: Color


func _init(club: String, c1: String, c2: String, px := 40.0) -> void:
	var skip := ["fc", "afc", "the", "of", "and"]
	for w in club.split(" ", false):
		if w.to_lower() not in skip and _t.length() < 3:
			_t += w[0].to_upper()
	_a = Color(c1)
	_b = Color(c2)
	custom_minimum_size = Vector2(px, px)
	size_flags_vertical = SIZE_SHRINK_CENTER
	mouse_filter = MOUSE_FILTER_IGNORE


func _shape(k: float) -> PackedVector2Array:
	var c := size / 2
	var u := minf(size.x, size.y) / 2 * k
	var p := PackedVector2Array([c + Vector2(-0.85, -0.95) * u, c + Vector2(0.85, -0.95) * u])
	for i in 9:
		var a := i / 8.0 * PI / 2
		p.append(c + Vector2(cos(a) * 0.85, 0.05 + sin(a) * 0.92) * u)
	for i in range(1, 9):
		var a := PI / 2 + i / 8.0 * PI / 2
		p.append(c + Vector2(cos(a) * 0.85, 0.05 + sin(a) * 0.92) * u)
	return p


func _draw() -> void:
	draw_colored_polygon(_shape(1), _b)
	draw_colored_polygon(_shape(0.84), _a)
	var fs := int(minf(size.x, size.y) * (0.42 if _t.length() > 2 else 0.5))
	var f := UiKit.COND
	draw_string(f, Vector2(0, size.y / 2 + fs * 0.32), _t, HORIZONTAL_ALIGNMENT_CENTER, size.x, fs, _b)
