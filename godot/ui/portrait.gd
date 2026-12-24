class_name Portrait
extends Control
## Head and shoulders of a player, drawn with simple shapes. Follows portrait() in c_core.js.

var p: Dictionary


func _init(player: Dictionary, size_px := 44.0) -> void:
	p = player
	custom_minimum_size = Vector2(size_px, size_px)
	size_flags_vertical = SIZE_SHRINK_CENTER
	mouse_filter = MOUSE_FILTER_IGNORE
	clip_contents = true


func _oval(c: Vector2, r: Vector2, color: Variant, from := 0.0, to := TAU) -> void:
	var pts := PackedVector2Array()
	for i in 25:
		var a := lerpf(from, to, i / 24.0)
		pts.append(c + Vector2(cos(a), sin(a)) * r)
	if is_equal_approx(to - from, TAU):
		pts.remove_at(24)
	draw_colored_polygon(pts, Color(color))


func _draw() -> void:
	var w := size.x
	var h := size.y
	var kit: Dictionary = Game.S.kit
	var u := minf(w, h) * 0.26
	var x := w / 2
	draw_style_box(UiKit.style(UiKit.PAN3, int(w * 0.22), 0, 0), Rect2(Vector2.ZERO, size))
	var look: Dictionary = p.get("look", {})
	var shirt: String = look.shirt if look else "#2b2f3a" if p.pos == "GK" else "#ff8a2b" if p.young else kit.c1
	var skin: String = look.skin if look else p.skin
	var hair: String = look.hair if look else p.hair
	var hs := int(look.get("hs", 0) if look else p.hs)
	_oval(Vector2(x, h + u * 0.1), Vector2(u * 1.75, u * 1.75), shirt, PI, TAU)
	if not look and p.pos != "GK" and not p.young:
		match kit.pat:
			"stripes":
				for i in [-1, 0, 1]:
					draw_rect(Rect2(x + i * u * 0.8 - u * 0.15, h - u * 1.3, u * 0.3, u * 1.3), Color(kit.c2))
			"halves": _oval(Vector2(x, h + u * 0.1), Vector2(u * 1.75, u * 1.75), kit.c2, -PI / 2, 0)
			_: draw_rect(Rect2(x - u * 1.55, h - u * 0.7, u * 3.1, u * 0.22), Color(kit.c2))
	draw_rect(Rect2(x - u * 0.3, h - u * 2.0, u * 0.6, u * 0.6), Color(skin).darkened(0.12))
	var c := Vector2(x, h - u * 2.5)
	_oval(c, Vector2(u * 0.82, u * 0.98), skin)
	match hs:
		0: _oval(c - Vector2(0, u * 0.3), Vector2(u * 0.88, u * 0.76), hair, PI, TAU)
		1:
			_oval(c - Vector2(0, u * 0.2), Vector2(u * 0.94, u * 0.9), hair, PI, TAU)
			draw_rect(Rect2(x - u * 0.94, c.y - u * 0.25, u * 0.24, u * 0.7), Color(hair))
			draw_rect(Rect2(x + u * 0.7, c.y - u * 0.25, u * 0.24, u * 0.7), Color(hair))
		2:
			for i in 7:
				draw_circle(Vector2(x - u * 0.7 + i * u * 0.23, c.y - u * (0.65 + 0.2 * sin(i * PI / 6))), u * 0.26, Color(hair))
		_: _oval(c - Vector2(0, u * 0.45), Vector2(u * 0.78, u * 0.55), hair, PI, TAU)
	for s in [-1, 1]:
		draw_circle(c + Vector2(s * u * 0.3, 0), u * 0.09, Color("#1d1d1d"))
	var smile: float = 0.2 if p.get("heart", 5) > 6 else -0.15 if p.get("heart", 5) < 3 else 0.02
	draw_polyline(PackedVector2Array([c + Vector2(-u * 0.25, u * 0.42), c + Vector2(0, u * (0.42 + smile)), c + Vector2(u * 0.25, u * 0.42)]), Color(0, 0, 0, 0.5), 1.3, true)
