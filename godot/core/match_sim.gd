class_name MatchSim
extends RefCounted
## The match engine from h_match.js. One step() is one minute. No view code:
## the screen reads the public fields and the lists "path", "links" and "awards".

const ZX := [0.08, 0.3, 0.5, 0.72, 0.9]
const W := [  # who is on the ball in which zone
	{"GK": 0.5, "DF": 3.0, "MF": 2.0, "ST": 0.3}, {"GK": 0.5, "DF": 3.0, "MF": 2.0, "ST": 0.3}, {"GK": 0.0, "DF": 1.0, "MF": 3.0, "ST": 1.0},
	{"GK": 0.0, "DF": 0.4, "MF": 2.5, "ST": 2.0}, {"GK": 0.0, "DF": 0.3, "MF": 1.5, "ST": 4.0}]
const CK := ["d", "k", "t", "c"]

signal goal_scored(mine: bool, scorer: String)

var opp: Dictionary
var opp_str: float
var xi: Array = []  # {p, e, pts, g, sl, red, yel}
var outs: Array = []
var pos_of: Array = []
var minute := 0
var h := 0  # our goals
var a := 0  # their goals
var side := 0  # 0: we have the ball
var zone := 2
var tac := 1
var press := 1
var flow := 0.0
var chem := 0.5
var xg := [0.0, 0.0]
var shots := [0, 0]
var touches := [0, 0]
var sum := {"k": 0, "t": 0, "d": 0, "c": 0, "f": 0}
var goals: Array = []  # {m, s, n}
var mom: Array = []
var log: Array = []  # [minute, text, kind], newest first
var half_time := false
var done := false
var skipping := false
var cmd := ""
var cmd_end := 0
var cooldown := {}
var subs := 0
var dec: Dictionary = {}  # open key moment
var dec_n := 0
var result: Dictionary = {}  # set at full time
var path: Array = []  # ball positions for the view
var links: Array = []  # [from, to] passes for the view
var awards: Array = []  # [player index, category, points] for the view

var _r: JsRng
var _dec_at: Array
var _last_my := 0.0
var _avg := 0.0
var _last_goal := -1


func _init() -> void:
	var S := Game.S
	opp = Game.opponent()
	tac = S.tac
	press = S.press
	pos_of = Game.slot_positions()
	for i in S.lineup.size():
		var p := Game.find_player(S.lineup[i])
		xi.append(_entry(p, 90 + p.fit / 10.0, i))
	opp_str = opp.str + (-0.2 if Game.home() else 0.3) + (0.3 if Game.matchday() > 9 else 0.0) + [0.1, 0.0, -0.15][press]
	_dec_at = [8 + Game.R.below(28), 36 + Game.R.below(8), 50 + Game.R.below(18), 70 + Game.R.below(15)]
	_r = JsRng.new(S.week * 991 + 7)
	var all := Game.all_players()
	var hearts := 0.0
	for p in all:
		hearts += p.heart
	chem = clampf(0.5 + hearts / all.size() / 20.0, 0.4, 1.0)
	var tifo: bool = S.choreo and Game.home()
	if tifo:
		flow = 0.5
		chem = minf(1, chem + 0.06)
		Game.add_stat("fans", 5)
		S.choreo = false
	var me := Game.club_name()
	_log("Kick-off! %s." % (me + " vs " + opp.n if Game.home() else opp.n + " vs " + me), 1)
	if tifo:
		_log("The fans unveil a huge tifo! Goosebumps.", 1)


static func _entry(p: Dictionary, energy: float, sl: int) -> Dictionary:
	return {"p": p, "e": energy, "pts": {"k": 0, "t": 0, "d": 0, "c": 0, "f": 0}, "g": 0, "sl": sl, "red": false, "yel": false, "rt": 0.0}


func _log(t: String, kind: int = 0) -> void:
	log.push_front([minute, t, kind])
	if log.size() > 60:
		log.pop_back()


func _live() -> Array:
	return range(xi.size()).filter(func(i): return not xi[i].red)


## Picks the player on the ball in a zone. Returns the index in xi.
func _actor(z: int) -> int:
	var l := _live().filter(func(i): return xi[i].p.pos != "GK" or z == 0)
	var total := 0.0
	for i in l:
		total += W[z][pos_of[xi[i].sl]]
	var t := total * _r.next()
	for i in l:
		t -= W[z][pos_of[xi[i].sl]]
		if t <= 0:
			return i
	return l[-1]


func _def_level() -> float:
	var l := _live().filter(func(i): return pos_of[xi[i].sl] == "DF" or pos_of[xi[i].sl] == "MF")
	var s := 0.0
	for i in l:
		s += (xi[i].p.a.d * 0.8 + xi[i].p.a.c * 0.2) * (0.55 + 0.45 * xi[i].e / 100.0)
	return s / maxi(1, l.size())


func _ball(who: int, z: int, y: float = -1.0) -> void:
	var x: float = ZX[z] + (_r.next() - 0.5) * 0.08
	if y < 0:
		y = 0.15 + _r.next() * 0.7
	path.append([1 - x if who else x, y])


func _xg(z: int, fin: float, def: float, head: bool = false) -> float:
	return clampf((0.14 if head else 0.18) * (1 + (fin - def) / 25.0) * (0.8 + _r.next() * 0.5) if z == 4 else 0.04 * (1 + (fin - def) / 25.0) * (0.8 + _r.next() * 0.5), 0.02, 0.7)


func _award(i: int, k: String, v: int) -> void:
	if v:
		xi[i].pts[k] += v
		sum[k] += v
		awards.append([i, k, v])


func _goal(who: int, scorer: String, x: float, how: String = "") -> void:
	if who == 0:
		h += 1
		_log("GOAL! %s %s (xG %.2f)" % [scorer, how, x], 1)
	else:
		a += 1
		_log("Goal for %s (xG %.2f)" % [opp.n, x], 2)
	goals.append({"m": minute, "s": who, "n": scorer})
	_last_goal = minute
	path.append([-0.01 if who else 1.01, 0.5])
	side = 1 - who
	zone = 2
	goal_scored.emit(who == 0, scorer)


func _my_shot(i: int, z: int, how: String, fixed: float = -1.0) -> void:
	var s: Dictionary = xi[i]
	var p: Dictionary = s.p
	var head := how == "Header"
	var fin: float = (p.a.t + p.a.d) / 2.0 if head else p.a.t * 1.05
	var x := fixed if fixed >= 0 else minf(0.75, _xg(z, fin * (0.6 + 0.4 * s.e / 100.0), opp_str, head))
	xg[0] += x
	shots[0] += 1
	_award(i, "t", U.jround(x * 60) + 1)
	if _r.next() < x:
		s.g += 1
		_goal(0, p.name, x, "heads it in" if head else "finishes the through ball" if how == "Through ball" else "scores")
	else:
		path.append([0.97, 0.3 + _r.next() * 0.4])
		_log("%s from %s, %s (xG %.2f)" % ["Header" if head else "Shot", p.name, "saved" if _r.next() < 0.5 else "wide", x])
		side = 1
		zone = 0


func _opp_shot(z: int) -> void:
	var gk: Dictionary = xi[0].p
	var fin := opp_str + (_r.next() - 0.5) * 3
	var x := _xg(z, fin, (gk.a.d + _def_level()) / 2.0, _r.next() < 0.25) * (0.88 if Game.up("dummies") >= 2 else 1.0)
	xg[1] += x
	shots[1] += 1
	if _r.next() < x:
		_goal(1, "", x)
	else:
		path.append([0.04, 0.4 + _r.next() * 0.2])
		_award(0, "d", 4)
		_log("%s shoots, %s saves (xG %.2f)" % [opp.n, gk.name, x])
		side = 0
		zone = 0


func _turn(who: int, z: int, winner: int = -1) -> void:
	side = 1 - who
	var nz := clampi(4 - z, 0, 3)
	if nz == 3 and _r.next() < 0.6:
		nz = 2
	zone = nz
	if winner >= 0:
		_award(winner, "d", 3)


## One phase of play. Returns true if a key moment opened.
func _act() -> bool:
	var z := zone
	var t: float = [-0.05, 0.0, 0.06][tac]
	var red := xi.filter(func(s): return s.red).size()
	touches[side] += 1
	if side == 0:
		var i := _actor(z)
		var s: Dictionary = xi[i]
		var ef: float = 0.6 + 0.4 * s.e / 100.0
		if z >= 3 and dec_n < 4 and minute >= _dec_at[dec_n] and minute != 45 and minute < 90 and not skipping:
			_open_decision(i, z)
			return true
		if z == 4 and _r.next() < 0.4:
			if _r.next() < 0.5:
				_turn(0, z)
				_ball(1, zone)
			else:
				_ball(0, 3)
			return false
		if z == 4 or (z == 3 and _r.next() < 0.07 + (0.06 if cmd == "attack" else 0.0)):
			_my_shot(i, z, "Shot")
			return false
		var sk: float = (s.p.a.k * 0.75 + s.p.a.c * 0.25) * ef
		var pr := 0.5 + (sk - opp_str) / 40.0 + flow * 0.08 + t - z * 0.05 - red * 0.04 + (0.05 if cmd == "build" else 0.0) + (0.02 if cmd == "focus" else 0.0)
		if _r.next() < pr:
			zone = z + 1
			_ball(0, zone)
			_award(i, "k", 2 + (1 if _r.next() < chem * 0.5 else 0))
			if _r.next() < 0.5:
				var j := _actor(zone)
				links.append([i, j])
				if _r.next() < chem * 0.4:
					_award(j, "c", 1)
		elif _r.next() < 0.35:
			_ball(0, z)
		else:
			if _r.next() < (0.2 if cmd == "focus" else 0.45):
				_award(i, "f", 1)
			_turn(0, z)
			_ball(1, zone)
	else:
		if z == 4 and _r.next() < 0.4:
			if _r.next() < 0.5:
				_turn(1, z, _actor(0))
			else:
				_ball(1, 3)
			return false
		if z == 4 or (z == 3 and _r.next() < 0.07):
			_opp_shot(z)
			return false
		var pr := 0.5 + (opp_str - _def_level()) / 40.0 - flow * 0.08 - t * 0.6 - z * 0.05 + red * 0.05 - (0.08 if cmd == "park" else 0.0) - (0.07 if cmd == "press" and z <= 2 else 0.0)
		if _r.next() < pr:
			zone = z + 1
			_ball(1, zone)
		elif _r.next() < 0.35:
			_ball(1, z)
		else:
			_turn(1, z, _actor(4 - z))
			_ball(0, zone)
	return false


func _open_decision(i: int, z: int) -> void:
	var s: Dictionary = xi[i]
	var A: Dictionary = s.p.a
	var ef: float = 0.6 + 0.4 * s.e / 100.0
	var others := _live().filter(func(j): return j != i and xi[j].p.pos != "GK")
	var st: int = U.sorted(others, func(x, y): return xi[y].p.a.t - xi[x].p.a.t)[0]
	var hd: int = U.sorted(others, func(x, y): return xi[y].p.a.t + xi[y].p.a.d - xi[x].p.a.t - xi[x].p.a.d)[0]
	var ps: Dictionary = xi[st].p
	var ph: Dictionary = xi[hd].p
	var sn := U.last_name(ps.name)
	var k: float = A.k * ef - opp_str
	var o: Array = []
	o.append({"k": "shot", "n": "Shot", "d": "from inside the box" if z == 4 else "from distance", "p": 1.0, "x": _xg(4, A.t * ef, opp_str) if z == 4 else 0.05 + _r.next() * 0.08})
	o.append({"k": "pass", "n": "Through ball", "d": "to " + sn, "p": clampf(0.42 + k / 18.0, 0.15, 0.8), "x": minf(0.5, _xg(4, ps.a.t, opp_str) + 0.05)})
	o.append({"k": "cross", "n": "Cross", "d": "to " + U.last_name(ph.name), "p": clampf(0.5 + k / 18.0, 0.2, 0.85), "x": _xg(4, (ph.a.t + ph.a.d) / 2.0, opp_str, true) + 0.06})
	o.append({"k": "hold", "n": "Hold", "d": "reset play", "p": 1.0, "x": 0.0})
	if Game.up("passwand") >= 2:
		o.insert(2, {"k": "one2", "n": "One-two", "d": "with " + sn, "p": clampf(0.55 + k / 16.0, 0.25, 0.9), "x": minf(0.65, _xg(4, A.t, opp_str) + 0.18)})
	if Game.up("torwand") >= 2:
		o.insert(1, {"k": "chip", "n": "Chip", "d": "over the keeper", "p": clampf(0.45 + (A.t * ef - opp_str) / 16.0, 0.2, 0.8), "x": 0.42})
	for q in o:
		if q.k != "hold":
			q.x = q.x * (0.65 + _r.next() * 0.7)
		q.bx = q.x
		q.bp = q.p
		q.hot = 0.0
	dec_n += 1
	path.append([ZX[z], 0.5])
	dec = {"i": i, "z": z, "st": st, "hd": hd, "opts": o.slice(0, 4), "left": 15.0}
	_log("Key moment: %s on the ball!" % s.p.name, 1)


## The odds move while the player thinks, like in the original.
func jitter_decision(now: float) -> void:
	for o in dec.opts:
		if o.k == "hold":
			continue
		if o.k == "shot" and o.hot < now and randf() < 0.045:
			o.hot = now + 1.3 + randf() * 0.9
		o.x = 0.55 + randf() * 0.2 if o.hot > now else clampf(o.bx * (0.72 + randf() * 0.6), 0.01, 0.8)
		if o.k != "shot":
			o.p = clampf(o.bp * (0.85 + randf() * 0.3), 0.08, 0.95)


func resolve_decision(k: String = "") -> void:
	if dec.is_empty():
		return
	var d := dec
	dec = {}
	var o: Dictionary = {}
	for q in d.opts:
		if q.k == k:
			o = q
			break
	if o.is_empty():
		o = d.opts[0]
		for q in d.opts:
			if q.p * q.x > o.p * o.x:
				o = q
	var s: Dictionary = xi[d.i]
	match o.k:
		"shot":
			_my_shot(d.i, d.z, "Shot", o.x)
			return
		"hold":
			zone = 2
			_ball(0, 2)
			_award(d.i, "c", 4)
			flow = minf(1, flow + 0.3)
			_log("%s calms things down." % s.p.name)
			return
	var j: int = d.hd if o.k == "cross" else d.i if o.k == "chip" else d.st
	links.append([d.i, j])
	if _r.next() >= o.p:
		_log("%s from %s does not come off." % [o.n, s.p.name])
		_award(d.i, "f", 2)
		_turn(0, d.z)
		_ball(1, zone)
		return
	_ball(0, 4, 0.5)
	_award(d.i, "k", 5)
	if o.k == "chip":
		xg[0] += o.x
		shots[0] += 1
		_award(d.i, "t", 25)
		if _r.next() < o.x * 1.4:
			s.g += 1
			_goal(0, s.p.name, o.x, "chips it in")
		else:
			_log("Chip just over!")
			side = 1
			zone = 0
	else:
		_my_shot(j, 4, "Header" if o.k == "cross" else "Through ball", o.x)


func step() -> void:
	if done or half_time or not dec.is_empty():
		return
	minute += 1
	for s in xi:
		if not s.red:
			s.e = maxf(5, s.e - (0.55 + (0.5 if cmd == "press" else 0.0) + (0.12 if tac == 2 else 0.0) + [-0.1, 0.0, 0.22][press]) * (1.25 - s.p.fit / 400.0))
	if cmd and minute >= cmd_end:
		cmd = ""
	if _r.next() < 0.3 * chem:
		var l := _live()
		var i: int = l[_r.below(l.size())]
		_award(i, "c", 1 + (1 if _r.next() < chem * 0.5 else 0))
	if _r.next() < 0.012:
		var l := _live()
		var s: Dictionary = xi[l[_r.below(l.size())]]
		if _r.next() < 0.12 and not s.yel:
			s.yel = true
			_log("Yellow card for %s." % s.p.name)
		elif _r.next() < 0.04 and s.yel:
			s.red = true
			_log("Second yellow! %s is sent off." % s.p.name, 2)
	var my: float = sum.k + sum.c * 0.5 + sum.d * 0.3
	var dm := my - _last_my
	_last_my = my
	_avg = _avg * 0.9 + dm * 0.1
	flow = clampf(flow * 0.5 + (dm - _avg) / 8.0, -1, 1)
	var n := 2 + (1 if _r.next() < 0.45 else 0)
	var zs := 0.0
	var k := 0
	while k < n:
		var opened := _act()
		zs += zone / 4.0 if side == 0 else -zone / 4.0
		k += 1
		if opened:
			break
	mom.append(clampf(zs / k * 1.3 + ((1 if side else -1) if _last_goal == minute else 0), -1, 1))
	if not dec.is_empty():
		return
	if minute == 45:
		half_time = true
		_log("Half time.", 1)
	if minute >= 90:
		done = true
		_log("Full time!", 1)
		_finish()


## 0 praise, 1 get loud, 2 stay calm
func half_time_talk(t: int) -> void:
	for s in xi:
		s.e = minf(100, s.e + (18 if t == 2 else 12))
	if t == 1:
		flow = 0.6
	if t == 0:
		chem = minf(1, chem + 0.08)
	half_time = false
	_log(["Praise in the dressing room. Spirits rise.", "The manager raises his voice. The lads are awake.", "Calm words. Legs recover."][t])


func can_shout(k: String) -> bool:
	return cooldown.get(k, 0) <= minute and not done


func shout(k: String) -> void:
	if not can_shout(k):
		return
	cmd = k
	cmd_end = minute + 10
	cooldown[k] = minute + 35
	for c in Game.D.CMDS:
		if c.k == k:
			_log("Shout: %s!" % c.n)


func bench() -> Array:
	var used := (xi + outs).map(func(s): return s.p.id)
	return Game.S.players.filter(func(p): return p.id not in used and p.inj == 0)


func substitute(out_i: int, id: int) -> void:
	if subs >= 3 or xi[out_i].red:
		return
	var s: Dictionary = xi[out_i]
	outs.append(s)
	xi[out_i] = _entry(Game.find_player(id), 100, s.sl)
	subs += 1
	_log("Sub: %s for %s." % [xi[out_i].p.name, s.p.name])


func skip_to_end() -> void:
	skipping = true
	resolve_decision()
	while not done:
		half_time = false
		step()
	skipping = false


func rating(s: Dictionary) -> float:
	var all := xi + outs
	var tot := func(x): return x.pts.k + x.pts.t + x.pts.d + x.pts.c - x.pts.f
	var avg := 0.0
	for x in all:
		avg += tot.call(x)
	avg /= all.size()
	return U.jround(clampf(6.4 + (tot.call(s) - avg) / 18.0 + 0.7 * s.g - (1.5 if s.red else 0.0), 3, 10) * 10) / 10.0


static func _book(t: Dictionary, own: int, other: int) -> void:
	t.Sp += 1
	t.G += own
	t.A += other
	t.P += 3 if own > other else 1 if own == other else 0
	t.F.append("S" if own > other else "U" if own == other else "N")


## Goals of a computer team, a Poisson draw.
static func _ai_goals(x: Dictionary, y: Dictionary) -> int:
	var lim := exp(-clampf(1.3 + (x.str - y.str) * 0.45, 0.3, 3.0))
	var k := 0
	var p := 1.0
	while true:
		k += 1
		p *= Game.R.next()
		if p <= lim or k >= 9:
			break
	return k - 1


func _finish() -> void:
	var S := Game.S
	var is_home := Game.home()
	_book(S.teams[0], h, a)
	_book(opp, a, h)
	var rest: Array = S.teams.slice(1).filter(func(t): return t.n != opp.n)
	for j in range(0, rest.size() - 1, 2):
		var gx := _ai_goals(rest[j], rest[j + 1])
		var gy := _ai_goals(rest[j + 1], rest[j])
		_book(rest[j], gx, gy)
		_book(rest[j + 1], gy, gx)
	var tot := 0
	for k in CK:
		tot += sum[k]
	tot = maxi(1, tot)
	var off := 0.0
	for k in CK:
		off += absf(float(sum[k]) / tot - Game.D.MIX[tac][k])
	var fit := 1 - 0.5 * off
	var extra := 0.0
	if Game.up("taktik"): extra += 0.3
	if Game.up("video"): extra += 0.2
	if Game.up("secret"): extra += 0.25
	if is_home and Game.up("st_wall") >= 2: extra += 0.3
	if is_home and Game.up("roof"): extra += 0.2
	var note := U.jround(clampf(3.6 + tot / 110.0 + fit * 2.4 + (h - a) * 0.45 + extra, 1, 10) * 10) / 10.0
	var pay := {}
	for k in CK:
		pay[k] = maxi(0, U.jround((sum[k] * (0.5 + note / 10.0) * (0.8 + fit * 0.4) - sum.f / 4.0) * 0.6))
		S.pts[k] += pay[k]
	var all := xi + outs
	for s in all:
		s.rt = rating(s)
	for s in all:
		var p: Dictionary = s.p
		p.last = s.rt
		var best := "d"
		for k in CK:
			if s.pts[k] > s.pts[best]:
				best = k
		Game.xp_gain(p, best, (s.pts.k + s.pts.t + s.pts.d + s.pts.c) / 3.0)
		p.fit = clampf(p.fit - 25, 0, 100)
		Game.add_heart(p, 0.3 + (2 if p.promise == Game.PROMISE_PLAY else 0))
		if p.promise == Game.PROMISE_PLAY:
			p.promise = Game.PROMISE_NONE
	var played := all.map(func(s): return s.p.id)
	for p in S.players:
		if p.id in played:
			continue
		Game.add_heart(p, -0.3 - (2 if p.promise == Game.PROMISE_PLAY else 0))
		if p.promise == Game.PROMISE_PLAY:
			p.promise = Game.PROMISE_NONE
			Game.log_line("%s is angry: he was promised minutes." % p.name)
	var income := 0
	if is_home:
		income = U.jround(Game.stadium_crowd() * Game.ticket_price() + Game.up("tribuene") * 2000)
	S.money += income
	S.tickets = income
	var main: Dictionary = S.spons.main
	if main.get("q", "") == "win" and h > a:
		var bonus := U.jround(main.w * 0.5)
		S.money += bonus
		Game.log_line("Win bonus from %s: %s." % [main.n, U.money(bonus)])
	Game.add_stat("media", 2 if h > a else -2 if h < a else 0)
	Game.add_stat("fans", (4 if h > a else -3 if h < a else 1) + U.jround(note - 6))
	Game.add_stat("moral", 6 if h > a else -5 if h < a else 1)
	S.played = true
	S.last = "%s %s vs %s" % ["Win" if h > a else "Defeat" if h < a else "Draw", "%d:%d" % ([h, a] if is_home else [a, h]), opp.n]
	Game.log_line("%s · match rating %.1f" % [S.last, note])
	result = {"note": note, "fit": fit, "pay": pay, "income": income, "best": U.sorted(all, func(x, y): return y.rt - x.rt)[0]}
	Game.changed.emit()
	Game.save_game()
