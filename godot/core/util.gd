class_name U
## Small helpers. jround() and sorted() follow JavaScript, so results match the browser game.


static func jround(v: float) -> int:
	return floori(v + 0.5)


## Stable sort like Array.sort in JavaScript. cmp returns a number below, equal to or above 0.
static func sorted(a: Array, cmp: Callable) -> Array:
	var r := a.duplicate()
	for i in range(1, r.size()):
		var v: Variant = r[i]
		var j := i - 1
		while j >= 0 and cmp.call(r[j], v) > 0:
			r[j + 1] = r[j]
			j -= 1
		r[j + 1] = v
	return r


static func num(n: float) -> String:
	var v := jround(absf(n))
	var t := str(v)
	var out := ""
	while t.length() > 3:
		out = "," + t.right(3) + out
		t = t.left(t.length() - 3)
	return ("−" if n < 0 and v > 0 else "") + t + out


static func money(n: float) -> String:
	return ("−" if n < 0 else "") + "£" + num(absf(n))


static func last_name(full: String) -> String:
	return full.get_slice(" ", full.get_slice_count(" ") - 1)


static func ordinal(n: int) -> String:
	if n % 100 > 10 and n % 100 < 14:
		return "%dth" % n
	return str(n) + ["th", "st", "nd", "rd"][n % 10] if n % 10 < 4 else "%dth" % n


static func lum(c: String) -> float:
	var k := Color(c)
	return 0.3 * k.r + 0.59 * k.g + 0.11 * k.b
