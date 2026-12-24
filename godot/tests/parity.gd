extends Node
## Compares the port with the original JavaScript rules, week by week.
## Run: godot --headless --path godot res://tests/parity.tscn

const CK := ["d", "k", "t", "c"]
var checks := 0
var errors := 0


func _ready() -> void:
	var ref: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://tests/reference.json"))
	var r := JsRng.new(12345)
	for v in ref.rng: same("rng", r.next(), v)
	r = JsRng.new(4000000000)
	for v in ref.rng2: same("rng2", r.next(), v)
	for run in ref.runs:
		play(run)
	if errors == 0: save_check()
	print("%d checks, %d errors" % [checks, errors])
	get_tree().quit(1 if errors else 0)


func same(what: String, got: Variant, want: Variant) -> void:
	checks += 1
	var ok: bool
	if (got is float or got is int) and (want is float or want is int):
		ok = absf(got - want) <= 1e-6 * maxf(1, absf(want))
	else:
		ok = typeof(got) == typeof(want) and got == want
	if not ok:
		errors += 1
		if errors <= 25:
			print("DIFF %s: port %s, original %s" % [what, got, want])


func snapshot(at: String, w: Dictionary) -> void:
	var S := Game.S
	for k in ["week", "season", "lvl", "day", "money", "fans", "media", "moral"]:
		same("%s %s" % [at, k], S[k], w[k])
	for i in 4:
		same("%s pts %s" % [at, CK[i]], S.pts[CK[i]], w.pts[i])
	var t := Game.table()
	for i in t.size():
		var row: Array = [t[i].n, t[i].Sp, t[i].P, t[i].G, t[i].A]
		for j in 5: same("%s table %d" % [at, i], row[j], w.table[i][j])
	var ps: Array = S.players + S.youth
	for i in ps.size():
		var p: Dictionary = ps[i]
		var row: Array = [p.name, p.pos] + CK.map(func(k): return p.a[k]) + CK.map(func(k): return p.xp[k]) + [p.fit, p.heart, p.wish, p.inj, p.last]
		for j in row.size(): same("%s player %d field %d" % [at, i, j], row[j], w.players[i][j])


func play(run: Dictionary) -> void:
	var cfg: Dictionary = run.cfg
	Game.R = JsRng.new(int(cfg.seed))
	Game.new_game({"name": "Hotham Bees", "stadium": "Honey Lane", "manager": "Alex Hartley", "c1": "#f2c200", "c2": "#111111"}, int(cfg.lvl))
	snapshot("start", run.start)
	for w in int(cfg.weeks):
		if errors > 25: return
		var S := Game.S
		var want: Dictionary = run.weeks[w]
		var at := "lvl%d w%d" % [cfg.lvl, w]
		Game.R = JsRng.new(int(cfg.seed) + w * 17 + 1)
		for k in cfg.buy: Game.build(k)
		if w == 1: Game.sign_sponsor("main", 0)
		if w == 2: Game.start_campaign("flyer")
		for n in 9:
			if S.day >= 3: break
			Game.train(CK[(n + w) % 4], n % 3)
			var ev := Game.end_slot()
			if not ev.is_empty(): Game.event_answer(ev, (n + w) % ev.e.o.size())
		Game.auto_week()
		if w % 3 == 0:
			Game.assistant_pick()
		else:
			S.form = Game.D.FORMS.keys()[w % Game.D.FORMS.size()]
			S.tac = w % 3
			S.press = (w + 1) % 3
			S.lineup = Game.auto_lineup()
		var m := MatchSim.new()
		while not m.done:
			if not m.dec.is_empty():
				var o: Array = m.dec.opts
				m.resolve_decision(o[(m.dec_n + w) % o.size()].k)
				continue
			if m.half_time: m.half_time_talk(w % 3)
			if m.minute == 12: m.shout(Game.D.CMDS[w % 5].k)
			if m.minute == 55: m.shout(Game.D.CMDS[(w + 2) % 5].k)
			if m.minute == 60 and m.subs == 0 and m.bench().size(): m.substitute(9, m.bench()[0].id)
			m.step()
		var x: Dictionary = want.match
		same(at + " opponent", m.opp.n, x.opp)
		same(at + " goals", m.h, x.h)
		same(at + " conceded", m.a, x.a)
		for i in 2:
			same(at + " xg", m.xg[i], x.xg[i])
			same(at + " shots", m.shots[i], x.shots[i])
			same(at + " touches", m.touches[i], x.pa[i])
		for k in x.sh: same(at + " sum " + k, m.sum[k], x.sh[k])
		same(at + " note", m.result.note, x.note)
		for i in 4: same(at + " pay", m.result.pay[CK[i]], x.pay[i])
		same(at + " income", m.result.income, x.inc)
		same(at + " log", m.log.size(), x.log)
		same(at + " momentum", m.mom.reduce(func(p, q): return p + q, 0.0), x.mom)
		for i in x.gl.size(): same(at + " scorer", [m.goals[i].m, m.goals[i].n], [int(x.gl[i][0]), x.gl[i][2]])
		Game.to_sunday()
		if Game.new_week(): Game.new_season()
		snapshot(at, want.after)


func save_check() -> void:
	var before := var_to_str(Game.S)
	same("save", Game.save_game(), true)
	Game.S = {}
	same("load", Game.load_game(), true)
	same("save round trip", var_to_str(Game.S) == before, true)
