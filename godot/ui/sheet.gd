class_name Sheet
extends Control
## Panel that slides in from the bottom. Content goes into the box that open() returns.

var _panel := PanelContainer.new()
var _box := VBoxContainer.new()
var _scroll := ScrollContainer.new()
var _dim := ColorRect.new()
var _on_close := Callable()
var _locked := false
var _tween: Tween
var is_open := false


func _init() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	_dim.color = Color(0, 0, 0, 0.45)
	_dim.gui_input.connect(func(e):
		if e is InputEventMouseButton and e.pressed and not _locked:
			close())
	add_child(_dim)
	var st := UiKit.style(UiKit.PAN, 22, 16, 14)
	st.corner_radius_bottom_left = 0
	st.corner_radius_bottom_right = 0
	_panel.add_theme_stylebox_override("panel", st)
	add_child(_panel)
	_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_panel.add_child(_scroll)
	_box.size_flags_horizontal = SIZE_EXPAND_FILL
	_scroll.add_child(_box)
	_box.minimum_size_changed.connect(_fit)
	resized.connect(_fit)
	visible = false


func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	_dim.set_anchors_and_offsets_preset(PRESET_FULL_RECT)


## locked: the player has to use a button, a tap outside does nothing.
func open(title: String, sub := "", on_close := Callable(), locked := false) -> VBoxContainer:
	var was := is_open
	UiKit.clear(_box)
	_scroll.scroll_vertical = 0
	_on_close = on_close
	_locked = locked
	is_open = true
	visible = true
	if title:
		_box.add_child(UiKit.label(title, 24, UiKit.INK, true))
	if sub:
		_box.add_child(UiKit.label(sub, 14, UiKit.MUT))
	if not was:
		_dim.modulate.a = 0
		_panel.position.y = size.y
		if _tween:
			_tween.kill()
		_tween = create_tween().set_parallel()
		_tween.tween_property(_dim, "modulate:a", 1.0, 0.2)
		_tween.tween_method(_place, 0.0, 1.0, 0.28).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	_fit.call_deferred()
	return _box


## Opens the same page again and keeps the scroll position.
func keep_scroll(redraw: Callable) -> void:
	var y := _scroll.scroll_vertical
	redraw.call()
	await get_tree().process_frame
	_scroll.scroll_vertical = y


func close() -> void:
	if not is_open:
		return
	is_open = false
	var cb := _on_close
	_on_close = Callable()
	if _tween:
		_tween.kill()
	_tween = create_tween().set_parallel()
	_tween.tween_property(_dim, "modulate:a", 0.0, 0.15)
	_tween.tween_method(_place, 1.0, 0.0, 0.18)
	_tween.chain().tween_callback(func(): visible = is_open)
	if cb.is_valid():
		cb.call()


var _shown := 1.0


func _place(t: float) -> void:
	_shown = t
	_panel.position.y = size.y - _panel.size.y * t


func _fit() -> void:
	if not visible:
		return
	var bottom := Safe.bottom(self)
	var h := minf(_box.get_combined_minimum_size().y + 28 + bottom, size.y * 0.8)
	(_panel.get_theme_stylebox("panel") as StyleBoxFlat).content_margin_bottom = 14 + bottom
	_panel.size = Vector2(size.x, h)
	_panel.position.x = 0
	_place(_shown)
