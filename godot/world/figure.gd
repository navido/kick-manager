class_name Figure
extends Node3D
## A person made of simple shapes. Walks to a target and swings arms and legs.

var goal := Vector3.INF
var speed := 2.4
var face := Vector3.INF  # look here while standing
var cheer := 0.0  # seconds left
var kick := 0.0
var busy := false  # a script moves this figure, no wandering
var _legs: Array[MeshInstance3D] = []
var _arms: Array[MeshInstance3D] = []
var _phase := randf() * TAU
var _pace := 0.0


## look: {shirt, shirt2, pat, shorts, socks, skin, hair, hs, track}
func _init(look: Dictionary) -> void:
	var b := MeshKit.new()
	var skin: String = look.skin
	var shirt: String = look.shirt
	var s2: String = look.get("shirt2", shirt)
	b.cyl(Vector3(0, 1.18, 0), 0.23, 0.6, shirt, 1.2, 10)
	b.ball(Vector3(0, 1.47, 0), Vector3(0.29, 0.1, 0.2), shirt, 10)
	match look.get("pat", ""):
		"stripes":
			for x in [-0.15, 0.0, 0.15]:
				b.box(Vector3(x, 1.17, 0), Vector3(0.06, 0.58, 0.53 - absf(x) * 0.6), s2)
		"hoops":
			for y in [1.0, 1.2, 1.4]:
				b.cyl(Vector3(0, y, 0), 0.268, 0.08, s2, 1.02, 10)
		"halves":
			b.box(Vector3(0.14, 1.17, 0), Vector3(0.24, 0.58, 0.43), s2)
		"sash":
			b.box(Vector3(0, 1.17, 0), Vector3(0.09, 0.66, 0.51), s2, Vector3(0, 0, 0.6))
		"plain":
			b.cyl(Vector3(0, 1.5, 0), 0.13, 0.05, s2, 0.9, 10)
	b.cyl(Vector3(0, 0.86, 0), 0.25, 0.2, look.shorts, 0.95, 10)
	b.cyl(Vector3(0, 1.55, 0), 0.075, 0.12, skin)
	b.ball(Vector3(0, 1.74, 0), Vector3(0.155, 0.185, 0.165), skin, 12)
	for x in [-0.055, 0.055]:
		b.ball(Vector3(x, 1.76, 0.15), Vector3.ONE * 0.02, "#1d1d1d", 6)
	match int(look.get("hs", 0)):
		0: b.ball(Vector3(0, 1.815, -0.025), Vector3(0.165, 0.125, 0.17), look.hair, 10)
		1:
			b.ball(Vector3(0, 1.81, -0.025), Vector3(0.17, 0.135, 0.175), look.hair, 10)
			b.ball(Vector3(0, 1.68, -0.1), Vector3(0.14, 0.13, 0.09), look.hair, 8)
		2:
			for i in 7:
				b.ball(Vector3(cos(i) * 0.09, 1.86 + 0.02 * (i % 2), sin(i) * 0.09 - 0.02), Vector3.ONE * 0.08, look.hair, 6)
		_: b.ball(Vector3(0, 1.84, -0.03), Vector3(0.15, 0.09, 0.15), look.hair, 10)
	if look.has("cap"):
		b.box(Vector3(0, 1.84, 0.2), Vector3(0.24, 0.03, 0.18), "#1b2229")
	add_child(b.commit())
	var track: bool = look.has("track")
	for side in [-1, 1]:
		var l := MeshKit.new()
		l.cyl(Vector3(0, -0.14, 0), 0.09, 0.3, look.shorts, 1.3)
		l.cyl(Vector3(0, -0.38, 0), 0.07, 0.24, look.shorts if track else skin, 1.15)
		l.cyl(Vector3(0, -0.62, 0), 0.06, 0.32, look.shorts if track else look.get("socks", shirt), 1.25)
		l.box(Vector3(0, -0.8, 0.05), Vector3(0.12, 0.09, 0.28), "#17191b")
		var leg := l.commit()
		leg.position = Vector3(side * 0.12, 0.85, 0)
		add_child(leg)
		_legs.append(leg)
		var a := MeshKit.new()
		a.cyl(Vector3(0, -0.12, 0), 0.075, 0.28, shirt, 1.15)
		a.cyl(Vector3(0, -0.37, 0), 0.05, 0.28, shirt if track else skin, 1.1)
		a.ball(Vector3(0, -0.53, 0), Vector3.ONE * 0.06, skin, 6)
		var arm := a.commit()
		arm.position = Vector3(side * 0.31, 1.45, 0)
		arm.rotation.z = side * 0.1
		add_child(arm)
		_arms.append(arm)
	scale = Vector3.ONE * 1.25


static func player_look(p: Dictionary, kit: Dictionary) -> Dictionary:
	if p.pos == "GK":
		return {"shirt": "#2b2f3a", "shorts": "#2b2f3a", "socks": "#2b2f3a", "skin": p.skin, "hair": p.hair, "hs": p.hs}
	if p.young:
		return {"shirt": "#ff8a2b", "shorts": "#1b2229", "socks": "#ff8a2b", "skin": p.skin, "hair": p.hair, "hs": p.hs}
	return {"shirt": kit.c1, "shirt2": kit.c2, "pat": kit.pat, "shorts": kit.sh, "socks": kit.c2, "skin": p.skin, "hair": p.hair, "hs": p.hs}


func go(p: Vector3) -> void:
	goal = p


func _process(dt: float) -> void:
	var v := Vector3.ZERO
	if goal != Vector3.INF:
		var d := goal - position
		d.y = 0
		var stepv := speed * dt
		if d.length() <= stepv:
			position = Vector3(goal.x, 0, goal.z)
			goal = Vector3.INF
		else:
			v = d.normalized() * speed
			position += v * dt
	animate(v, dt)


## v is the current speed in the world. The match view calls this directly.
func animate(v: Vector3, dt: float) -> void:
	_pace = lerpf(_pace, clampf(v.length() / 5.0, 0, 1.1), minf(1, dt * 8))
	if v.length() > 0.3:
		_turn(v, dt * 10)
	elif face != Vector3.INF:
		_turn(face - global_position, dt * 5)
	_phase += dt * (6 + _pace * 8)
	var sw := sin(_phase) * _pace
	for i in 2:
		var s := 1 if i else -1
		_legs[i].rotation.x = sw * s * 0.9
		_arms[i].rotation.x = -sw * s * 0.8
	if kick > 0:
		kick -= dt
		_legs[1].rotation.x = -sin(kick / 0.3 * PI) * 1.2
	if cheer > 0:
		cheer -= dt
		position.y = absf(sin(_phase)) * 0.35
		for arm in _arms:
			arm.rotation.x = PI * 0.95
	else:
		position.y = 0


func _turn(d: Vector3, k: float) -> void:
	if d.length_squared() > 0.001:
		rotation.y = lerp_angle(rotation.y, atan2(d.x, d.z), minf(1, k))
