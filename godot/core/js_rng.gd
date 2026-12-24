class_name JsRng
extends RefCounted
## Same random generator as rng() in c_core.js. The same seed gives the same numbers.

var s: int = 0


func _init(seed_value: int = 1) -> void:
	s = seed_value & 0xFFFFFFFF


func next() -> float:
	s = (s + 0x6D2B79F5) & 0xFFFFFFFF
	var t := ((s ^ (s >> 15)) * (1 | s)) & 0xFFFFFFFF
	t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
	return float(t ^ (t >> 14)) / 4294967296.0


func below(n: int) -> int:
	return floori(next() * n)


func pick(a: Array) -> Variant:
	return a[below(a.size())]
