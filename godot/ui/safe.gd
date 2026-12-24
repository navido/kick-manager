class_name Safe
## Space for the notch and the home bar, in interface units.


static func _insets(c: Control) -> Vector2:
	if not OS.has_feature("mobile"):
		return Vector2.ZERO
	var win := DisplayServer.window_get_size()
	var r := DisplayServer.get_display_safe_area()
	var k := c.get_viewport_rect().size.y / maxf(1, win.y)
	return Vector2(maxf(0, r.position.y), maxf(0, win.y - r.end.y)) * k


static func top(c: Control) -> float:
	return _insets(c).x


static func bottom(c: Control) -> float:
	return _insets(c).y
