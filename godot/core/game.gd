extends Node
## Club state and all rules outside the match. Ported from c_core.js, g_actions.js, l_club.js,
## x_stadium.js, w_transfer.js (wages only) and z_balance.js. No view code in here.

const SAVE_PATH := "user://save.dat"
const SAVE_VERSION := 1
const CK := ["d", "k", "t", "c"]
const DAYS := ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const SLOT_NAMES := ["Morning", "Afternoon", "Evening"]
const SEASON_MD := 18
const BAL_XP := 0.45
const BAL_FANS := 0.25
const BAL_MORALE := 0.25
const PROMISE_NONE := -1
const PROMISE_PLAY := 9  # 0 to 3 is a promised training category

signal changed
signal facility_built(key: String)

var D: Dictionary = {}  # tables from data/game_data.json
var S: Dictionary = {}  # everything that is saved
var R := JsRng.new(1)
var ups: Array = []  # [player, category] for each stat that went up since the last clear


func _ready() -> void:
	# The game counts in pounds, but three texts in the original say euros.
	D = JSON.parse_string(FileAccess.get_file_as_string("res://data/game_data.json").replace("€", "£"))
	R = JsRng.new(int(Time.get_unix_time_from_system() * 1000.0) % 1000000)


# --- Queries ---------------------------------------------------------------

func up(k: String) -> int:
	return S.up.get(k, 0)


func club_name() -> String:
	return S.club.name


## Club colours, the darker one first.
func club_colors() -> Array:
	var a: String = S.club.c1
	var b: String = S.club.c2
	return [a, b] if U.lum(a) < U.lum(b) else [b, a]


func matchday() -> int:
	return S.week - S.ss + 1


func home() -> bool:
	return matchday() % 2 == 1


func opponent() -> Dictionary:
	return S.teams[1 + ((matchday() - 1) % 9)]


func league_name(l: int = -1) -> String:
	return D.LVLN[str(S.lvl if l < 0 else l)]


func table() -> Array:
	return U.sorted(S.teams, func(a, b):
		if a.P != b.P: return b.P - a.P
		var d: int = (b.G - b.A) - (a.G - a.A)
		return d if d != 0 else b.G - a.G)


func position() -> int:
	var t := table()
	for i in t.size():
		if t[i].n == club_name():
			return i + 1
	return 0


func all_players() -> Array:
	return S.players + S.youth if up("jugend") > 0 else S.players.duplicate()


func find_player(id: int) -> Dictionary:
	for p in S.players + S.youth:
		if p.id == id:
			return p
	return {}


func overall(p: Dictionary) -> int:
	return U.jround(p.a.k + p.a.t + p.a.d + p.a.c + 18 + (p.a.d * 0.6 if p.pos == "GK" else 0.0))


func day_key() -> int:
	return S.week * 10 + S.day


# --- New game --------------------------------------------------------------

func make_player(i: int, young: bool = false) -> Dictionary:
	var r := JsRng.new(i * 977 + 13)
	var q := 7 if young else 10
	var pos: String = ["MF", "ST", "DF"][i % 3] if young else D.POSL[i % D.POSL.size()]
	var p := {"id": i, "pos": pos, "young": young}
	p.name = r.pick(D.FIRST) + " " + D.LAST[(i * 7 + 3) % D.LAST.size()]
	p.age = 16 + r.below(3) if young else 19 + r.below(14)
	p.char = r.pick(D.CHAR)
	p.a = {}
	for k in ["k", "t", "d", "c"]:  # order of the original, it decides who gets which number
		p.a[k] = q + r.below(5 if k == "c" else 6)
	p.pot = 17 + r.below(4) if young else 12 + r.below(7)
	p.xp = {"k": 0.0, "t": 0.0, "d": 0.0, "c": 0.0}
	p.heart = 2.0 if young else 2.0 + r.below(4)
	p.fit = 100.0
	p.last = 0.0
	p.talked = -1
	p.praised = -1
	p.wish = r.below(4) if r.next() < 0.3 else -1
	p.push = false
	p.inj = 0
	p.promise = PROMISE_NONE
	p.sal = 0
	p.skin = r.pick(D.SKIN)
	p.hair = r.pick(D.HAIR)
	p.hs = r.below(4)
	p.nr = 30 + i % 10 if young else [1, 2, 4, 5, 3, 6, 8, 10, 7, 9, 11, 12, 15, 14, 19, 16][i % 16]
	match pos:
		"GK":
			p.a.d += 4
			p.a.t = maxi(3, p.a.t - 5)
		"ST": p.a.t += 3
		"MF": p.a.k += 3
		"DF": p.a.d += 3
	return p


static func _team(n: String, c1: String, c2: String, strength: float) -> Dictionary:
	return {"n": n, "c1": c1, "c2": c2, "P": 0, "G": 0, "A": 0, "Sp": 0, "S": 0, "U": 0, "N": 0, "str": strength, "F": []}


func make_league(level: int, keep: Array, seed_value: int, me: Dictionary) -> Array:
	var r := JsRng.new(seed_value)
	var names: Array = D.LEAGUES[str(level)]
	var pool: Array = []
	for n in names:
		if not keep.any(func(t): return t.n == n):
			pool.append([n, r.next()])
	pool = U.sorted(pool, func(a, b): return a[1] - b[1])
	var ts: Array = []
	for t in keep:
		ts.append(_team(t.n, t.c1, t.c2, 0.0))
	while ts.size() < 9:
		var n: String = pool.pop_front()[0] if pool.size() else "Club %d" % ts.size()
		var ci := (names.find(n) + level * 3) % int(D.TCOLS.size())
		ts.append(_team(n, D.TCOLS[ci][0], D.TCOLS[ci][1], 0.0))
	for i in ts.size():
		ts[i].str = 11.2 + (5 - level) * 2 + (((i + 1) * 37) % 7) * 0.33
	return [_team(me.n, me.c1, me.c2, 0.0)] + ts


## club: {name, stadium, manager, c1, c2, pattern, shorts}
func new_game(club: Dictionary, level: int = 5) -> void:
	S = {"v": SAVE_VERSION, "club": {"name": club.name, "stadium": club.stadium, "c1": club.c1, "c2": club.c2}, "mgr": club.manager,
		"kit": {"pat": club.get("pattern", "plain"), "c1": club.c1, "c2": club.c2, "sh": club.get("shorts", club.c2)}, "kit_week": 1,
		"spons": {"main": {}, "sleeve": {}, "naming": {}, "boards": []}, "offers": {}, "camp": [], "tv": false,
		"fin": {}, "week": 1, "day": 0, "slot": 0, "season": 1, "ss": 1, "lvl": level,
		"money": 250000, "pts": {"k": 60, "t": 60, "d": 60, "c": 60}, "up": {}, "players": [], "youth": [], "plan": {},
		"lineup": [], "tac": 1, "form": "4-4-2", "press": 1, "assist": false, "assist_why": "", "teams": [],
		"log": [], "fans": 50, "media": 45, "moral": 60, "events": 0, "played": false, "last": "", "hist": [],
		"tickets": 0, "pressed": -1, "choreo": false, "season_res": {}}
	for k in D.UP:
		S.up[k] = 0
	for i in 16:
		S.players.append(make_player(i))
	for i in 3:
		S.youth.append(make_player(140 + i, true))
	S.teams = make_league(level, [], 17 + level, {"n": club.name, "c1": club.c1, "c2": club.c2})
	var b := 5 - level
	if b > 0:
		for p in S.players + S.youth:
			for k in CK:
				p.a[k] += U.jround(b * 2.4)
			p.pot += b * 2
		S.money = [0, 2000000, 1200000, 700000, 400000, 250000][level]
		for k in CK:
			S.pts[k] += b * 40
	# A club in a higher league already has stands.
	var stands: Dictionary = {3: ["st_main"], 2: ["st_main", "st_back"], 1: ["st_main", "st_back", "st_west", "st_wall", "stadlights"]}
	for k in stands.get(level, []):
		S.up[k] = 1
	changed.emit()


# --- Save ------------------------------------------------------------------

func save_game() -> bool:
	if S.is_empty():
		return false
	# Write to a second file first. A crash while saving then keeps the old file.
	var f := FileAccess.open(SAVE_PATH + ".tmp", FileAccess.WRITE)
	if f == null:
		push_warning("Save failed: %s" % error_string(FileAccess.get_open_error()))
		return false
	f.store_var(S)
	f.close()
	return DirAccess.rename_absolute(SAVE_PATH + ".tmp", SAVE_PATH) == OK


func load_game() -> bool:
	if not FileAccess.file_exists(SAVE_PATH):
		return false
	var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
	var d: Variant = f.get_var() if f and f.get_length() > 0 else null
	if not d is Dictionary or d.get("v") != SAVE_VERSION:
		return false
	S = d
	for k in D.UP:  # facilities added in a later version
		if not S.up.has(k):
			S.up[k] = 0
	return true


func delete_save() -> void:
	S = {}
	if FileAccess.file_exists(SAVE_PATH):
		DirAccess.remove_absolute(SAVE_PATH)


func log_line(t: String) -> void:
	S.log.push_front(t)
	if S.log.size() > 60:
		S.log.resize(60)


# --- Points, buildings -----------------------------------------------------

func add_stat(k: String, v: float) -> void:
	S[k] = _clean(clampf(S[k] + v, 0, 100))


## Fans, media and morale stay whole numbers.
func _clean(v: float) -> Variant:
	return int(v) if v == floorf(v) else v


func cost(k: String) -> Dictionary:
	return D.UP[k].cost[up(k)] if up(k) < D.UP[k].lv.size() else {}


func can_pay(c: Dictionary) -> bool:
	for k in c:
		if (S.money if k == "m" else S.pts[k]) < c[k]:
			return false
	return true


func build(k: String) -> bool:
	var c := cost(k)
	if c.is_empty() or not can_pay(c):
		return false
	for q in c:
		if q == "m":
			S.money -= int(c[q])
		else:
			S.pts[q] -= int(c[q])
	S.up[k] += 1
	match k:
		"derby":
			add_stat("fans", 10)
			add_stat("media", 10)
		"fanzone": add_stat("fans", 6)
		"stadlights": add_stat("fans", 2)
		"roof": add_stat("fans", 5)
	log_line("%s: %s is finished." % [D.UP[k].n, D.UP[k].lv[up(k) - 1][0]])
	facility_built.emit(k)
	changed.emit()
	return true


# --- Players and training --------------------------------------------------

func xp_gain(p: Dictionary, k: String, v: float) -> int:
	v *= BAL_XP * (14.0 / (p.a[k] + 4))
	p.xp[k] += v * (2 if p.push else 1)
	var n := 0
	while p.xp[k] >= 20 and p.a[k] < maxi(p.pot, p.a[k]) and p.a[k] < 20:
		p.xp[k] -= 20
		p.a[k] += 1
		n += 1
	if p.xp[k] >= 20 and (p.a[k] >= p.pot or p.a[k] >= 20):
		p.xp[k] = 19.0
	if n:
		log_line("%s: %s rises to %d." % [p.name, D.CAT[k].n, p.a[k]])
		ups.append([p, k])
	return n


func add_heart(p: Dictionary, v: float) -> void:
	p.heart = clampf(p.heart + v, 0, 10)


## One group session. Returns [{p, v, wish}] for each player who took part. intensity: 0 light, 1 balanced, 2 hard
func train(cat: String, intensity: int) -> Array:
	var st: String = D.UNIT[cat].st
	var station := up(st)
	var mult := 1 + 0.25 * station * (1.33 if station >= D.UP[st].lv.size() else 1.0)
	mult *= 1 + [0.0, 0.1, 0.2, 0.35][up("rasen")] + up("tribuene") * 0.05
	var inten: float = [0.65, 1.0, 1.45][intensity]
	var small := 1 + 0.15 * up("smallpitch") if cat == "k" or cat == "c" else 1.0
	var ci := CK.find(cat)
	var out: Array = []
	var total := 0
	for p in all_players().filter(func(q): return q.inj == 0):
		var mood: float = 0.55 + p.heart * 0.07
		var fitf: float = 0.5 + p.fit / 200.0
		var v := maxi(1, U.jround(p.a[cat] / 3.0 * mult * small * mood * inten * fitf * (0.8 + R.next() * 0.4)))
		var wish: bool = p.promise == ci or p.wish == ci
		if wish:
			add_heart(p, 2)
			p.wish = -1
			p.promise = PROMISE_NONE
		xp_gain(p, cat, v * 1.4)
		p.push = false
		p.fit = clampf(p.fit - [3, 10, 18][intensity], 0, 100)
		if intensity == 2 and R.next() < 0.05 - up("rasen") * 0.012 - (0.012 if up("gym") >= 5 else 0.0):
			p.inj = 2 + R.below(4)
			log_line("%s got injured in training." % p.name)
		total += v
		out.append({"p": p, "v": v, "wish": wish})
	S.pts[cat] += total
	log_plan(cat)
	changed.emit()
	return out


func solo(p: Dictionary, k: String) -> int:
	var station: int = up({"k": "passwand", "t": "torwand", "d": "dummies", "c": "lounge"}[k])
	var v := U.jround(p.a[k] * 1.2 * (1 + 0.25 * station))
	xp_gain(p, k, v * 3)
	var pts := U.jround(v * 0.6)
	S.pts[k] += pts
	log_plan("solo")
	return pts


func recovery() -> void:
	for p in all_players():
		p.fit = minf(100, p.fit + 28 + (12 if up("gym") >= 4 else 0))
	S.pts.c += 4
	log_plan("regen")


func scout_youth() -> void:
	for p in S.youth:
		xp_gain(p, R.pick(CK), 24 * (2 if up("akademie") else 1))
	S.pts.k += 6
	log_plan("scout")


func sponsor_meeting() -> int:
	var v: int = 12000 + S.fans * 300 + up("tribuene") * 8000
	S.money += v
	log_plan("sponsor")
	return v


func praise(p: Dictionary) -> void:
	p.praised = day_key()
	p.talked = day_key()
	add_heart(p, 1)
	S.pts.c += 2


## p.wish is an index into CK. The original reads the text with another order, so there the
## player can ask for passing drills but wants duels. Here the text matches the wish.
func wish_text(p: Dictionary) -> String:
	for w in D.WISHQ:
		if w[0] == CK[p.wish]:
			return w[1]
	return ""


## Question and answers for a talk: {q, o: [[text, effect], ...]}
func talk_topic(p: Dictionary) -> Dictionary:
	if p.wish >= 0:
		return {"q": wish_text(p), "o": [["“We will do it. This week.”", {"heart": 0.5, "promise": 2}], ["“The plan stands.”", {"heart": -1}], ["“Earn it.”", {"push": 1, "heart": -0.5}]]}
	var t: Dictionary = D.TOPICS[(p.id * 7 + S.day + S.week) % D.TOPICS.size()]
	if p.heart >= 8 and R.next() < 0.4:
		return {"q": "I will run twice as much for you on Saturday, gaffer.", "o": t.o}
	return t


func talk_answer(p: Dictionary, e: Dictionary) -> void:
	p.talked = day_key()
	var h: float = e.get("heart", 0)
	add_heart(p, h * (1 + up("lounge") * 0.15 if h > 0 else 1.0))
	if e.has("push"):
		p.push = true
	if e.has("promise"):
		p.promise = p.wish if e.promise == 2 else PROMISE_PLAY
	elif p.wish >= 0:
		p.wish = -1
	S.pts.c += int(e.get("chem", 0))


# --- Days and weeks --------------------------------------------------------

func log_plan(kind: String) -> void:
	S.plan["%d_%d_%d" % [S.week, S.day, S.slot]] = kind


## Moves to the next slot. Returns an event to show, or {}.
func end_slot() -> Dictionary:
	if S.day >= 5:
		return {}
	S.slot += 1
	if S.slot > 2:
		S.slot = 0
		new_day()
	var ev := _maybe_event()
	changed.emit()
	save_game()
	return ev


func new_day() -> void:
	S.day += 1
	var all := all_players()
	for p in all:
		p.fit = minf(100, p.fit + 12 + up("lounge") * 3 + [0, 3, 3, 6, 6, 10][up("gym")] + (8 if up("recov") else 0))
		if p.inj:
			p.inj -= 1
			if p.inj and up("icebath"):
				p.inj -= 1
			if p.inj and up("gym") >= 2 and R.next() < 0.5:
				p.inj -= 1
			if not p.inj:
				log_line("%s is fit again." % p.name)
		if p.wish < 0 and R.next() < 0.1 and all.filter(func(q): return q.wish >= 0).size() < 2:
			p.wish = R.below(4)
		if up("lounge") < 3:
			add_heart(p, -0.12)


func _maybe_event() -> Dictionary:
	if S.day >= 5 or R.next() > 0.35:
		return {}
	var i: int = S.events % D.EV2.size()
	S.events += 1
	var e: Dictionary = D.EV2[(i * 7 + S.week * 3) % D.EV2.size()]
	return {"e": e, "p": R.pick(S.players)}


## Returns true if the answer costs the slot.
func event_answer(ev: Dictionary, j: int) -> bool:
	var o: Array = ev.e.o[j]
	var e: Dictionary = o[1]
	S.money += int(e.get("money", 0))
	for k in ["fans", "moral", "media"]:
		if e.has(k):
			add_stat(k, e[k])
	if e.has("heartOne"):
		add_heart(ev.p, e.heartOne)
	log_line("%s · %s" % [o[0], o[2]])
	for p in all_players():
		if e.has("fit"):
			p.fit = minf(100, p.fit + e.fit)
		if e.has("heart"):
			add_heart(p, e.heart)
	for k in CK:
		if e.has(k):
			S.pts[k] = maxi(0, S.pts[k] + int(e[k]))
	changed.emit()
	return e.has("slot")


## The assistant runs every free slot until Saturday. Returns {n, pts}.
func auto_week() -> Dictionary:
	var tot := {"k": 0, "t": 0, "d": 0, "c": 0}
	var n := 0
	while S.day < 5:
		var cat: String = CK[0]
		for k in CK:
			if S.pts[k] + tot[k] < S.pts[cat] + tot[cat]:
				cat = k
		for p in all_players().filter(func(q): return q.inj == 0):
			var v := maxi(1, U.jround(p.a[cat] / 3.0 * 0.8 * (0.55 + p.heart * 0.07)))
			xp_gain(p, cat, v * 1.2)
			tot[cat] += v
			p.fit = clampf(p.fit - 6, 0, 100)
		log_plan(cat)
		n += 1
		S.slot += 1
		if S.slot > 2:
			S.slot = 0
			new_day()
	for k in CK:
		S.pts[k] += tot[k]
	changed.emit()
	save_game()
	return {"n": n, "pts": tot}


func to_sunday() -> void:
	S.day = 6
	changed.emit()
	save_game()


## Closes the week. Returns true if the season is over: then call new_season().
func new_week() -> bool:
	_week_tick()
	if matchday() >= SEASON_MD:
		S.season_res = _season_result()
		changed.emit()
		save_game()
		return true
	S.week += 1
	_monday()
	log_line("Week %d: wages, upkeep and sponsor money booked." % S.week)
	changed.emit()
	save_game()
	return false


func _monday() -> void:
	S.day = 0
	S.slot = 0
	S.played = false
	S.offers = {}
	for k in S.plan.keys():  # keep the saved plan small
		if int(k.get_slice("_", 0)) < S.week:
			S.plan.erase(k)


func _week_tick() -> void:
	for k in ["padel", "bball"]:
		if up(k):
			S.pts.c += 5
			add_stat("moral", 1)
	if up("museum"):
		add_stat("fans", 1)
		add_stat("media", 1)
	S.money += week_finance() - S.tickets
	S.tickets = 0
	for k in ["main", "sleeve", "naming"]:
		var c: Dictionary = S.spons[k]
		if not c.is_empty():
			c.weeks -= 1
			if c.weeks <= 0:
				log_line("Contract with %s has expired." % c.n)
				S.spons[k] = {}
	for b in S.spons.boards:
		b.weeks -= 1
	S.spons.boards = S.spons.boards.filter(func(b): return b.weeks > 0)
	S.tv = false
	for c in S.camp:
		var C: Dictionary = D.CAMPS[c.k]
		add_stat("fans", C.fans)
		add_stat("media", C.get("media", 0))
		if C.has("tv"):
			S.tv = true
		c.left -= 1
	S.camp = S.camp.filter(func(c): return c.left > 0)
	add_stat("fans", U.jround((S.media - 50) / 20.0))
	# Fans and morale move back towards a level that fits the results.
	var eq: float = clampf(36 + (10 - position()) * 3 + S.media / 10.0, 20, 90)
	S.fans = clampi(U.jround(S.fans + (eq - S.fans) * BAL_FANS), 0, 100)
	S.moral = clampi(U.jround(S.moral + (60 - S.moral) * BAL_MORALE), 0, 100)


func _season_result() -> Dictionary:
	var t := table()
	var pos := position()
	var lv: int = S.lvl
	var res := "up" if pos <= 2 and lv > 1 else "down" if pos >= 9 and lv < 5 else "stay"
	var prize := U.jround([0, 360000, 180000, 90000, 45000, 20000][lv] * (11 - pos) / 10.0 / 500.0) * 500
	return {"pos": pos, "lv": lv, "res": res, "prize": prize, "season": S.season, "champ": pos == 1, "t": t.map(func(x): return x.n),
		"next": lv - 1 if res == "up" else lv + 1 if res == "down" else lv}


func new_season() -> void:
	var r: Dictionary = S.season_res
	if r.is_empty():
		return
	var old := table()
	var me := club_name()
	var keep: Array = []
	for i in old.size():
		if old[i].n == me:
			continue
		match r.res:
			"up": if i < 2: keep.append(old[i])
			"down": if i >= 8: keep.append(old[i])
			_: if (r.lv == 1 or i >= 2) and (r.lv == 5 or i < 8): keep.append(old[i])
	S.money += r.prize
	S.hist.append({"season": r.season, "lvl": r.lv, "pos": r.pos, "res": r.res})
	if r.res == "up":
		add_stat("fans", 8)
		add_stat("moral", 10)
	elif r.res == "down":
		add_stat("fans", -6)
		add_stat("moral", -12)
	S.lvl = r.next
	S.teams = make_league(r.next, keep.slice(0, 8 if r.res == "stay" else 1), S.season * 131 + r.next, S.teams[0])
	S.season += 1
	S.season_res = {}
	log_line("Season %d: %s in %s%s. Prize %s." % [r.season, U.ordinal(r.pos), league_name(r.lv), {"up": ", promoted", "down": ", relegated", "stay": ""}[r.res], U.money(r.prize)])
	S.week += 1
	S.ss = S.week
	S.last = ""
	_monday()
	changed.emit()
	save_game()


# --- Money, sponsors, marketing, press -------------------------------------

func stadium_capacity() -> int:
	return 2500 + [0, 3500, 9000][up("st_main")] + [0, 3000, 8500][up("st_back")] + [0, 4000][up("st_west")] + [1500, 9000, 24500][up("st_wall")] + (6000 if up("corners") else 0)


func stadium_crowd() -> int:
	return mini(stadium_capacity(), U.jround((1800 + S.fans * 140) * (1 + (5 - S.lvl) * 1.25)))


func ticket_price() -> float:
	return 6 + (5 - S.lvl) * 3.5


func player_value(p: Dictionary) -> int:
	var af: float = 1.45 if p.age < 21 else 1.2 if p.age < 24 else 1.0 if p.age < 29 else 0.7 if p.age < 32 else 0.4
	return maxi(5000, U.jround(25000 * pow(1.085, overall(p) - 66) * af * (1 + (p.pot - 14) * 0.04) / 1000.0) * 1000)


## Wages are fixed the first time they are needed, like in the original.
func wage_bill() -> int:
	var sum := 1500
	for p in all_players():
		if p.sal == 0:
			p.sal = 60 if p.young else U.jround((player_value(p) * 0.005 + 100) / 10.0) * 10
		sum += p.sal
	return sum


func upkeep() -> int:
	return S.up.values().reduce(func(a, v): return a + v, 0) * 450


func kit_score() -> int:
	var k: Dictionary = S.kit
	var pat: int = {"plain": 0, "stripes": 10, "hoops": 8, "halves": 6, "sash": 12}[k.pat]
	return U.jround(clampf(35 + absf(U.lum(k.c1) - U.lum(k.c2)) * 45 + pat + (0 if S.spons.main.is_empty() else 5) - (S.week - S.kit_week) * 0.6, 10, 100))


func weekly_sponsors() -> int:
	var s := 0
	for k in ["main", "sleeve", "naming"]:
		s += S.spons[k].get("w", 0)
	for b in S.spons.boards:
		s += b.w * (2 if up("banden") >= 3 else 1)
	return U.jround(s * (1.1 if up("screen") else 1.0) * (1.1 if up("st_main") >= 2 else 1.0))


func _shop_income() -> int:
	if not up("fanshop"):
		return 0
	var boost := 1.0
	for c in S.camp:
		boost += D.CAMPS[c.k].get("merch", 0)
	return U.jround((S.fans * 60 + kit_score() * 40) * up("fanshop") * boost)


## Fills S.fin with the lines of this week and returns the balance.
func week_finance() -> int:
	S.fin = {"Sponsors": weekly_sponsors(), "Club shop": _shop_income(), "Tickets": U.jround(S.tickets * (1.2 if up("fanzone") else 1.0)),
		"Clubhouse bar": [0, 3000, 3000, 7000, 12000][up("clubhaus")], "Wages": -wage_bill(), "Upkeep": -upkeep()}
	return S.fin.values().reduce(func(a, v): return a + v, 0)


func board_slots() -> int:
	return [0, 4, 8, 12][up("banden")]


func sponsor_offers(slot: String) -> Array:
	if not S.offers.has(slot):
		S.offers[slot] = _make_offers(slot)
	return S.offers[slot]


func _make_offers(slot: String) -> Array:
	var r := JsRng.new(S.week * 131 + slot.length() * 7)
	var base: Array = D.SLOTS[slot].base
	var mult: float = [1, 3.2, 2.2, 1.5, 1, 0.6][S.lvl] * (0.7 + S.fans / 100.0 * 0.6) * (0.7 + S.media / 100.0 * 0.6)
	mult *= (1 + [0, 0.3, 0.7][up("slounge")]) * (1 + [0, 0, 0.15, 0.15, 0.3][up("clubhaus")]) * (1.2 if S.tv else 1.0)
	var used: Array = S.spons.boards.map(func(b): return b.n)
	for k in ["main", "sleeve", "naming"]:
		used.append(S.spons[k].get("n", ""))
	var out: Array = []
	for i in 3:
		var q: Array = r.pick(D.QUIRKS)
		var n := ""
		for tries in 31:
			n = r.pick(D.SPN)
			if n not in used:
				break
		used.append(n)
		var w := U.jround((base[0] + r.next() * (base[1] - base[0])) * mult / 50.0) * 50
		if q[0] == "fans": w = U.jround(w * 1.35 / 50.0) * 50
		if q[0] == "long": w = U.jround(w * 1.15 / 50.0) * 50
		out.append({"n": n, "w": w, "weeks": 34 if q[0] == "long" else 8 + r.below(18), "q": q[0] if q[0] else "", "qt": q[1]})
	return out


func sign_sponsor(slot: String, i: int) -> void:
	var o: Dictionary = sponsor_offers(slot).pop_at(i)
	if slot == "board":
		S.spons.boards.append(o)
	else:
		S.spons[slot] = o
	if o.q == "fans":
		add_stat("fans", -4)
	log_line("New sponsor: %s (%s)." % [o.n, D.SLOTS[slot].n])
	changed.emit()
	save_game()


func campaign_cost(k: String) -> int:
	return U.jround(D.CAMPS[k].cost * (0.75 if up("marketing") >= 3 else 1.0))


func start_campaign(k: String) -> void:
	S.money -= campaign_cost(k)
	S.camp.append({"k": k, "left": int(D.CAMPS[k].weeks)})
	S.pts.c += 3
	log_line("Campaign launched: %s." % D.CAMPS[k].n)
	changed.emit()
	save_game()


## Fan and press appointments. Each one costs a slot. Returns a line for the player.
func appointment(k: String) -> String:
	log_plan("fans" if k in ["open", "sign", "pub", "choreo"] else "press")
	match k:
		"open":
			add_stat("fans", 4)
			S.pts.c += 10
			return "Open training: the fans love it"
		"sign":
			add_stat("fans", 3)
			var v: int = 1500 + S.fans * 80
			S.money += v
			return "Signing session: +%s" % U.money(v)
		"pub":
			add_stat("moral", 6)
			for p in all_players():
				add_heart(p, 0.5)
			return "Club pub: the mood is great"
		"choreo":
			S.choreo = true
			return "Tifo ready for the next home game"
		"interview":
			var ok := R.next() < 0.8
			add_stat("media", 4 + R.below(4) if ok else -5)
			return "Good interview. The press likes you." if ok else "Slip of the tongue. Mockery follows."
		"exclusive":
			add_stat("media", 10)
			add_stat("fans", 3)
			for p in all_players():
				add_heart(p, -0.3)
			return "Exclusive: front page!"
	return ""


func press_questions() -> Array:
	return [0, 1, 2].map(func(i): return D.PQ[(S.week * 3 + i * 2) % D.PQ.size()])


func press_answer(e: Dictionary) -> void:
	for k in ["fans", "media", "moral"]:
		add_stat(k, e.get(k, 0))
	for p in all_players():
		add_heart(p, e.get("heartAll", 0))


func set_kit(pattern: String, c1: String, c2: String, shorts: String) -> void:
	S.kit = {"pat": pattern, "c1": c1, "c2": c2, "sh": shorts}
	S.kit_week = S.week
	S.teams[0].c1 = c1
	S.teams[0].c2 = c2
	changed.emit()
	save_game()


# --- Line-up ---------------------------------------------------------------

func form_counts(f: String) -> Array:
	var p := Array(f.split("-")).map(func(x): return int(x))
	return [p[0], p.slice(1, -1).reduce(func(a, b): return a + b, 0), p[-1]]


func slot_positions(f: String = "") -> Array:
	var c := form_counts(f if f else S.form)
	var out := ["GK"]
	for i in c[0]: out.append("DF")
	for i in c[1]: out.append("MF")
	for i in c[2]: out.append("ST")
	return out


func auto_lineup(f: String = "") -> Array:
	var av: Array = S.players.filter(func(p): return p.inj == 0)
	var c := form_counts(f if f else S.form)
	var used: Array = []
	for t in [["GK", "d", 1], ["DF", "d", c[0]], ["MF", "k", c[1]], ["ST", "t", c[2]]]:
		var free: Array = av.filter(func(p): return p.id not in used)
		free = U.sorted(free, func(a, b):
			var q := int(b.pos == t[0]) - int(a.pos == t[0])
			return q if q else b.a[t[1]] - a.a[t[1]])
		used.append_array(free.slice(0, t[2]).map(func(p): return p.id))
	return used


## Replaces missing or injured players. Call this before the line-up is shown.
func check_lineup() -> void:
	if S.lineup.size() != 11 or S.lineup.any(func(id): return find_player(id).is_empty() or find_player(id).inj > 0):
		S.lineup = auto_lineup()


func assistant_pick() -> void:
	var nx := opponent()
	var xi := auto_lineup("4-4-2")
	var sum := 0.0
	for id in xi:
		sum += overall(find_player(id))
	var d: float = (sum / xi.size() - 18) / 4 + (0.2 if home() else -0.3) - nx.str
	var p: Array
	if d > 1: p = ["4-3-3", 2, 2, "We are clearly better. Go for it: three up front and press high."]
	elif d > 0.3: p = ["4-2-3-1", 2, 1, "We have the edge. Attack, but keep two in front of the defence."]
	elif d > -0.3: p = ["4-4-2", 1, 1, "An even game. Stay solid and balanced."]
	elif d > -1: p = ["4-2-3-1", 0, 1, "They are a bit stronger. Sit a little deeper and stay compact."]
	else: p = ["5-3-2", 0, 0, "They are much stronger. Five at the back, save energy, hit on the break."]
	S.form = p[0]
	S.tac = p[1]
	S.press = p[2]
	S.assist_why = p[3]
	S.lineup = auto_lineup()
