class_name Pages
extends RefCounted
## All pages that open in the bottom sheet on the club grounds.

var main: Main
var sheet: Sheet
var _intensity := 1
var _build_tab := "training"
var _pick := -1  # line-up slot that is being changed

const TABS := [["training", "Training"], ["verein", "Club"], ["fans", "Fans"], ["sponsor", "Sponsors"], ["medien", "Media"], ["x", "Special"]]


func _init(m: Main) -> void:
	main = m
	sheet = m.sheet


func _close_button(b: VBoxContainer, text := "Close") -> void:
	b.add_child(UiKit.button(text, sheet.close, "ghost", 44))


func _cat_color(k: String) -> Color:
	return Color(Game.D.CAT[k].c)


# --- The current slot ------------------------------------------------------

func slot() -> void:
	var S := Game.S
	var b := sheet.open("%s, %s" % [Game.DAYS[S.day], Game.SLOT_NAMES[S.slot].to_lower()], "What do you do with this slot? The match is on Saturday against %s." % Game.opponent().n)
	b.add_child(UiKit.head("Training intensity"))
	b.add_child(UiKit.segments(["Light", "Balanced", "Hard"], _intensity, func(i):
		_intensity = i
		sheet.keep_scroll(slot)))
	b.add_child(UiKit.label(["Less XP, fitness −3", "Full XP, fitness −10", "More XP, fitness −18, small injury risk"][_intensity], 13, UiKit.MUT))
	var dark: bool = S.slot == 2 and not Game.up("flutlicht")
	if dark:
		b.add_child(UiKit.label("Too dark for training. Build floodlights to train in the evening.", 14, UiKit.WARN))
	for k in Game.CK:
		var u: Dictionary = Game.D.UNIT[k]
		var want := Game.all_players().filter(func(p): return p.wish == Game.CK.find(k)).size()
		b.add_child(UiKit.row(Game.D.CAT[k].n[0], _cat_color(k), u.n, u.d + (" · %d want this" % want if want else ""), Game.D.CAT[k].n, main.start_training.bind(k, _intensity), not dark, _cat_color(k)))
	b.add_child(UiKit.head("Other things"))
	b.add_child(UiKit.row("+", "#3fd0e8", "Recovery", "Fitness +%d for everyone" % (40 if Game.up("gym") >= 4 else 28), "", _do.bind(func():
		Game.recovery()
		return "Recovery: everyone is fitter")))
	b.add_child(UiKit.row("Y", "#5ee08a", "Work with the youngsters", "Extra XP for the three youth players", "", _do.bind(func():
		Game.scout_youth()
		return "The youngsters learn faster")))
	b.add_child(UiKit.row("£", UiKit.WARN, "Sponsor meeting", "Brings money at once", "", _do.bind(func(): return "Sponsor meeting: +" + U.money(Game.sponsor_meeting()))))
	b.add_child(UiKit.row("»", UiKit.PAN3, "Skip this slot", "", "", _do.bind(func(): return "")))
	b.add_child(UiKit.row("»»", UiKit.PAN3, "Go to Saturday", "Assistant Brennan runs all free slots, with 20 % fewer points", "", main.auto_week))


## Runs an action, shows its line and ends the slot.
func _do(action: Callable) -> void:
	sheet.close()
	var t: String = action.call()
	if t:
		main.toast(t)
	main.end_slot()


func training_report(cat: String, points: int, ups: Array, hurt: Array) -> void:
	var b := sheet.open("Training report", "%s · +%d %s" % [Game.D.UNIT[cat].n, points, Game.D.CAT[cat].n], main.end_slot)
	for q in ups:
		b.add_child(UiKit.row("+1", _cat_color(q[1]), q[0].name, "%s is now %d" % [Game.D.CAT[q[1]].n, q[0].a[q[1]]]))
	for p in hurt:
		b.add_child(UiKit.row("!", UiKit.ACC, p.name, "Injured for %d days" % p.inj))
	if ups.is_empty():
		b.add_child(UiKit.label("Nobody went up a level today. The XP is saved.", 15, UiKit.MUT))
	b.add_child(UiKit.button("Next", sheet.close))


func week_report(r: Dictionary, ups: Array) -> void:
	var b := sheet.open("Week done", "Assistant Brennan led %d sessions." % r.n)
	for k in Game.CK:
		b.add_child(UiKit.bar(Game.D.CAT[k].n, r.pts[k], maxf(1, r.pts.values().max()), _cat_color(k), "+%d" % r.pts[k]))
	for q in ups.slice(0, 6):
		b.add_child(UiKit.row("+1", _cat_color(q[1]), q[0].name, "%s is now %d" % [Game.D.CAT[q[1]].n, q[0].a[q[1]]]))
	b.add_child(UiKit.button("To matchday", sheet.close))


func calendar() -> void:
	var S := Game.S
	var b := sheet.open("Week %d" % S.week, "Season %d · matchday %d of %d" % [S.season, Game.matchday(), Game.SEASON_MD])
	var names := {"solo": "1-on-1 training", "regen": "Recovery", "sponsor": "Sponsor meeting", "scout": "Youth", "fans": "Fans", "press": "Press"}
	for d in 7:
		var text := ""
		if d == 5:
			text = "%s against %s" % ["Home game" if Game.home() else "Away game", Game.opponent().n]
		elif d == 6:
			text = "Rest day, press conference"
		else:
			var parts: Array = []
			for s in 3:
				var v: String = S.plan.get("%d_%d_%d" % [S.week, d, s], "")
				parts.append(Game.D.UNIT[v].n if v in Game.CK else names.get(v, "free"))
			text = " · ".join(parts)
		b.add_child(UiKit.row(Game.DAYS[d].left(2), UiKit.OK if d == S.day else UiKit.PAN3, Game.DAYS[d], text))
	if S.day < 5:
		b.add_child(UiKit.button("Go to Saturday", main.auto_week, "ghost"))
	_close_button(b)


# --- Players ---------------------------------------------------------------

func _player_row(p: Dictionary, cb: Callable) -> Control:
	var note := "%s · %d years · fitness %d" % [p.pos, p.age, roundi(p.fit)]
	if p.inj:
		note = "%s · injured for %d days" % [p.pos, p.inj]
	elif p.wish >= 0:
		note += " · has a wish"
	var r := UiKit.row("", UiKit.PAN3, p.name, note, str(Game.overall(p)), cb)
	var h: HBoxContainer = r.get_child(1).get_child(0)
	var pic := Portrait.new(p, 42)
	h.add_child(pic)
	h.move_child(pic, 0)
	return r


func squad(youth := false) -> void:
	var b := sheet.open("Squad", "" if not youth or Game.up("jugend") else "Build the youth pitch first. Then the youngsters train with the team.")
	b.add_child(UiKit.segments(["First team", "Youth"], int(youth), func(i): squad(i == 1)))
	for p in U.sorted(Game.S.youth if youth else Game.S.players, func(x, y): return ["GK", "DF", "MF", "ST"].find(x.pos) - ["GK", "DF", "MF", "ST"].find(y.pos)):
		b.add_child(_player_row(p, player.bind(p)))
	_close_button(b)


func player(p: Dictionary) -> void:
	var S := Game.S
	var b := sheet.open("")
	var h := HBoxContainer.new()
	h.add_child(Portrait.new(p, 72))
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 0)
	v.add_child(UiKit.label(p.name, 22, UiKit.INK, true))
	v.add_child(UiKit.label("%s · No. %d · %d years · %s" % [p.pos, p.nr, p.age, p.char], 14, UiKit.MUT))
	h.add_child(v)
	b.add_child(h)
	for k in Game.CK:
		b.add_child(UiKit.bar(Game.D.CAT[k].n, p.a[k], 20, _cat_color(k)))
	b.add_child(UiKit.bar("Fitness", p.fit, 100, UiKit.OK if p.fit > 60 else UiKit.WARN if p.fit > 35 else UiKit.ACC))
	b.add_child(UiKit.bar("Trust", p.heart, 10, "#ff8fa3"))
	b.add_child(UiKit.label("Potential %d · value %s%s" % [p.pot, U.money(Game.player_value(p)), " · last rating %.1f" % p.last if p.last else ""], 14, UiKit.MUT))
	var away: bool = p.young and not Game.up("jugend")
	if p.inj:
		b.add_child(UiKit.label("Injured for %d days" % p.inj, 15, UiKit.ACC, true))
	b.add_child(UiKit.row("“", UiKit.PAN3, "Talk", "Has a wish" if p.wish >= 0 else "Already talked today" if p.talked == Game.day_key() else "Ask how things are going", "", talk.bind(p), p.talked != Game.day_key() and not away))
	b.add_child(UiKit.row("+", UiKit.PAN3, "Praise", "Trust +1, Chemistry +2", "", func():
		Game.praise(p)
		main.hud()
		if main.grounds.people.has(p.id):
			main.grounds.people[p.id].cheer = 1.6
		sheet.close()
		main.toast("%s is delighted." % p.name.get_slice(" ", 0)), p.praised != Game.day_key() and not away))
	b.add_child(UiKit.head("1-on-1 training (costs the slot, triple XP)"))
	var can: bool = S.day < 5 and p.inj == 0 and not away
	b.add_child(UiKit.segments(Game.CK.map(func(k): return Game.D.CAT[k].n), -1, func(i):
		_do(func():
			var k: String = Game.CK[i]
			Game.ups.clear()
			var pts := Game.solo(p, k)
			return "%s trained: +%d %s%s" % [U.last_name(p.name), pts, Game.D.CAT[k].n, ", one level up" if Game.ups.size() else ""])))
	for x in b.get_child(-1).get_children():
		x.disabled = not can
	_close_button(b)


func talk(p: Dictionary) -> void:
	var t := Game.talk_topic(p)
	var b := sheet.open(p.name)
	b.add_child(UiKit.label("“%s”" % t.q, 17))
	for i in t.o.size():
		b.add_child(UiKit.row(str(i + 1), UiKit.PAN3, t.o[i][0], "", "", func():
			var before: float = p.heart
			Game.talk_answer(p, t.o[i][1])
			main.hud()
			sheet.close()
			main.toast("%s: trust %s" % [U.last_name(p.name), "goes up" if p.heart > before else "goes down" if p.heart < before else "stays the same"])))


func staff(s: Dictionary) -> void:
	var lines := {"co": ["We should work on defending. Saturday’s opponents counter.", "If you want, I plan the rest of the week. Then it is straight to the match."],
		"wart": ["Whoever slide-tackles on my pitch mows it too.", "With floodlights we could train in the evening."],
		"physio": ["Hard training costs fitness. Give them some recovery.", "Good mood heals faster. No joke."],
		"praes": ["The board wants promotion. No pressure.", "A new bus? Bring points, then we talk."]}
	var b := sheet.open(s.name, s.role)
	b.add_child(UiKit.label("“%s”" % lines[s.id].pick_random(), 17))
	_close_button(b)


# --- Events ----------------------------------------------------------------

func event(ev: Dictionary) -> void:
	var who: String = ev.p.name if ev.e.who == "pl" else ""
	for s in Game.D.STAFF:
		if s.id == ev.e.who:
			who = s.name
	var b := sheet.open(who, "Event", Callable(), true)
	b.add_child(UiKit.label(ev.e.t, 17))
	for i in ev.e.o.size():
		var o: Array = ev.e.o[i]
		b.add_child(UiKit.row(str(i + 1), UiKit.PAN3, o[0], o[2], "", func():
			var costs_slot := Game.event_answer(ev, i)
			sheet.close()
			main.toast(o[2])
			main.hud()
			if costs_slot:
				main.end_slot()))


# --- Build -----------------------------------------------------------------

func _cost_text(c: Dictionary) -> String:
	var parts: Array = []
	for k in Game.CK:
		if c.has(k):
			parts.append("%d %s" % [c[k], Game.D.CAT[k].n])
	parts.append(U.money(c.m))
	return " · ".join(parts)


func _facility(b: VBoxContainer, k: String) -> void:
	var u: Dictionary = Game.D.UP[k]
	var l := Game.up(k)
	var top: int = u.lv.size()
	if l >= top:
		b.add_child(UiKit.row(str(l), UiKit.PAN3, u.n, "Fully upgraded · " + u.lv[top - 1][0], "", Callable()))
		return
	var c := Game.cost(k)
	var ok := Game.can_pay(c)
	b.add_child(UiKit.row("%d/%d" % [l, top] if top > 1 else "", _cat_color(u.cat), "%s: %s" % [u.n, u.lv[l][0]], u.lv[l][1] + "\n" + _cost_text(c), "Build" if ok else "", main.build.bind(k), ok, UiKit.OK))


func build() -> void:
	var b := sheet.open("Build", "Every level shows on the grounds. Upkeep per week: %s" % U.money(Game.upkeep()))
	for half in [TABS.slice(0, 3), TABS.slice(3)]:
		var at: int = half.map(func(t): return t[0]).find(_build_tab)
		b.add_child(UiKit.segments(half.map(func(t): return t[1]), at, func(i):
			_build_tab = half[i][0]
			build()))
	for k in Game.D.UP:
		if Game.D.UP[k].tab == _build_tab:
			_facility(b, k)
	_close_button(b)


func site(key: String) -> void:
	var s: Array = Grounds.SITES[key]
	var b := sheet.open(s[0], "Capacity %s · expected crowd %s" % [U.num(Game.stadium_capacity()), U.num(Game.stadium_crowd())] if key == "stadium" else "")
	for k in s[6]:
		_facility(b, k)
	match key:
		"heim":
			b.add_child(UiKit.button("Club office", club, "ghost"))
			if Game.S.day == 6 and Game.S.pressed != Game.S.week:
				b.add_child(UiKit.button("Press conference", press, "ghost"))
		"kabine": b.add_child(UiKit.button("Squad", squad, "ghost"))
		"pitch": if Game.S.day < 5: b.add_child(UiKit.button("Lead training", slot, "ghost"))
		"fanshop", "fanclub", "kiosk": b.add_child(UiKit.button("Fans", fans, "ghost"))
		"marketing": b.add_child(UiKit.button("Campaigns", marketing, "ghost"))
		"presse": b.add_child(UiKit.button("Press", media, "ghost"))
		"slounge": b.add_child(UiKit.button("Sponsors", sponsors, "ghost"))
	_close_button(b)


# --- Club ------------------------------------------------------------------

func club() -> void:
	var S := Game.S
	var b := sheet.open(Game.club_name(), "%s · %s · manager %s" % [S.club.stadium, Game.league_name(), S.mgr])
	var pos := Game.position()
	b.add_child(UiKit.row(str(pos), UiKit.WARN, "Table", "%s place" % U.ordinal(pos), "", league))
	b.add_child(UiKit.row("£", UiKit.OK, "Finances", "Balance this week", U.money(Game.week_finance()), finances))
	b.add_child(UiKit.row("S", "#ff8f2e", "Sponsors", "Income per week", U.money(Game.weekly_sponsors()), sponsors))
	b.add_child(UiKit.row("F", "#3fd0e8", "Fans", "Morale %d" % S.moral, str(S.fans), fans))
	b.add_child(UiKit.row("M", "#ff7eb6", "Marketing", "%d campaigns running" % S.camp.size(), "", marketing))
	b.add_child(UiKit.row("P", "#8fd3ff", "Press", "Media image", str(S.media), media))
	b.add_child(UiKit.row("K", S.kit.c1, "Kit", "Design score", str(Game.kit_score()), kit))
	b.add_child(UiKit.row("H", UiKit.PAN3, "Stadium", "%s seats" % U.num(Game.stadium_capacity()), "", func():
		sheet.close()
		main.look_at_site("stadium")))
	b.add_child(UiKit.head("News"))
	for l in S.log.slice(0, 6):
		b.add_child(UiKit.label(l, 14, UiKit.MUT))
	b.add_child(UiKit.button("Start again", confirm_reset, "warn", 44))
	_close_button(b)


func confirm_reset() -> void:
	var b := sheet.open("Start again?", "This deletes your save. You cannot undo it.")
	b.add_child(UiKit.button("Delete the save and start again", main.reset, "warn"))
	b.add_child(UiKit.button("Keep playing", sheet.close))


func league() -> void:
	var S := Game.S
	var b := sheet.open(Game.league_name(), "Season %d · matchday %d of %d · %s" % [S.season, Game.matchday(), Game.SEASON_MD, "top 2 go up" if S.lvl == 5 else "bottom 2 go down" if S.lvl == 1 else "top 2 go up, bottom 2 go down"])
	_table(b)
	_close_button(b)


func _table(b: VBoxContainer) -> void:
	var g := GridContainer.new()
	g.columns = 5
	g.add_theme_constant_override("h_separation", 10)
	g.add_theme_constant_override("v_separation", 9)
	b.add_child(g)
	for t in ["#", "Club", "Pl", "Goals", "Pts"]:
		g.add_child(UiKit.label(t, 13, UiKit.MUT, true, t == "Club"))
	var tab := Game.table()
	for i in tab.size():
		var x: Dictionary = tab[i]
		var me: bool = x.n == Game.club_name()
		var c := UiKit.OK if i < 2 and Game.S.lvl > 1 else UiKit.ACC if i >= 8 and Game.S.lvl < 5 else UiKit.MUT
		g.add_child(UiKit.label(str(i + 1), 15, c, true, false))
		g.add_child(UiKit.label(x.n, 15, UiKit.WARN if me else UiKit.INK, me))
		for v in [str(x.Sp), "%d:%d" % [x.G, x.A], str(x.P)]:
			g.add_child(UiKit.label(v, 15, UiKit.INK, me, false))


func finances() -> void:
	var sum := Game.week_finance()
	var b := sheet.open("Finances", "Forecast for this week · cash %s" % U.money(Game.S.money))
	_finance_rows(b)
	b.add_child(UiKit.row("=", UiKit.PAN3, "Balance", "", U.money(sum)))
	_close_button(b)


func _finance_rows(b: VBoxContainer) -> void:
	for k in Game.S.fin:
		var v: int = Game.S.fin[k]
		var h := HBoxContainer.new()
		h.add_child(UiKit.label(k, 15, UiKit.MUT))
		h.add_child(UiKit.label(("+" if v > 0 else "") + U.money(v), 15, UiKit.OK if v > 0 else UiKit.ACC if v < 0 else UiKit.MUT, true, false))
		b.add_child(h)


func sponsors() -> void:
	var S := Game.S
	var b := sheet.open("Sponsors", "Income per week: %s. Offers grow with fans, press and the sponsor lounge." % U.money(Game.weekly_sponsors()))
	for k in ["main", "sleeve"] + (["naming"] if Game.up("slounge") >= 2 else []):
		var c: Dictionary = S.spons[k]
		if c.is_empty():
			b.add_child(UiKit.row("?", UiKit.WARN, Game.D.SLOTS[k].n, "Free · see the offers of this week", "", offers.bind(k)))
		else:
			b.add_child(UiKit.row("£", UiKit.OK, "%s: %s" % [Game.D.SLOTS[k].n, c.n], "%d weeks left · %s" % [c.weeks, c.qt], U.money(c.w)))
	var n := Game.board_slots()
	b.add_child(UiKit.head("Pitchside boards: %d of %d in use" % [S.spons.boards.size(), n]))
	for c in S.spons.boards:
		b.add_child(UiKit.row("£", UiKit.OK, c.n, "%d weeks left" % c.weeks, U.money(c.w)))
	if S.spons.boards.size() < n:
		b.add_child(UiKit.row("?", UiKit.WARN, "Free board", "See the offers of this week", "", offers.bind("board")))
	elif n == 0:
		b.add_child(UiKit.label("Build pitchside boards first.", 14, UiKit.MUT))
	_close_button(b)


func offers(kind: String) -> void:
	var b := sheet.open(Game.D.SLOTS[kind].n, "Offers of week %d" % Game.S.week)
	var o := Game.sponsor_offers(kind)
	for i in o.size():
		b.add_child(UiKit.row(o[i].n[0], UiKit.PAN3, o[i].n, "%d weeks · %s" % [o[i].weeks, o[i].qt], U.money(o[i].w), func():
			Game.sign_sponsor(kind, i)
			main.toast("%s signs!" % Game.S.log[0].trim_prefix("New sponsor: ").get_slice(" (", 0))
			main.grounds.rebuild()
			main.hud()
			sponsors(), true, UiKit.OK))
	if o.is_empty():
		b.add_child(UiKit.label("No more offers this week.", 15, UiKit.MUT))
	b.add_child(UiKit.button("Back", sponsors, "ghost", 44))


func marketing() -> void:
	var lv := Game.up("marketing")
	var b := sheet.open("Marketing", "Marketing office level %d. Campaigns bring fans." % lv)
	for k in Game.D.CAMPS:
		var c: Dictionary = Game.D.CAMPS[k]
		var run: Array = Game.S.camp.filter(func(x): return x.k == k)
		var price := Game.campaign_cost(k)
		var text: String = "Running, %d weeks left" % run[0].left if run else "Needs marketing office level %d" % c.lv if lv < c.lv else c.d
		b.add_child(UiKit.row(str(int(c.weeks)), "#ff7eb6", c.n, text, U.money(price), func():
			Game.start_campaign(k)
			main.toast(c.n + " is live!")
			main.hud()
			marketing(), run.is_empty() and lv >= c.lv and Game.S.money >= price))
	_close_button(b)


func _appointment(b: VBoxContainer, k: String, title: String, sub: String, ok: bool) -> void:
	b.add_child(UiKit.row("1", UiKit.PAN3, title, sub, "", _do.bind(Game.appointment.bind(k)), ok and Game.S.day < 5))


func fans() -> void:
	var S := Game.S
	var b := sheet.open("Fans")
	b.add_child(UiKit.bar("Fans", S.fans, 100, "#3fd0e8"))
	b.add_child(UiKit.bar("Morale", S.moral, 100, UiKit.WARN))
	b.add_child(UiKit.bar("Kit", Game.kit_score(), 100, "#ff7eb6"))
	b.add_child(UiKit.head("Appointments, one slot each"))
	var club_lv := Game.up("fanclub")
	_appointment(b, "open", "Open training", "Fans +4, Chemistry +10", true)
	_appointment(b, "sign", "Signing session", "Fans +3 and shirt sales" if Game.up("fanshop") else "Needs the club shop", Game.up("fanshop") > 0)
	_appointment(b, "pub", "Evening at the club pub", "Morale +6, trust +½ for everyone" if club_lv else "Needs the club pub", club_lv > 0)
	_appointment(b, "choreo", "Tifo for the home game", "Already prepared" if S.choreo else "Better start, fans +5" if club_lv >= 2 else "Needs the supporters club", club_lv >= 2 and not S.choreo)
	_close_button(b)


func media() -> void:
	var S := Game.S
	var b := sheet.open("Press")
	b.add_child(UiKit.bar("Media", S.media, 100, "#ff8f2e"))
	b.add_child(UiKit.head("Appointments, one slot each"))
	var lv := Game.up("presse")
	_appointment(b, "interview", "Give an interview", "Media up, small risk" if lv else "Needs the press cabin", lv > 0)
	_appointment(b, "exclusive", "Give an exclusive", "Media +10, fans +3, the team grumbles" if lv >= 2 else "Needs the media centre", lv >= 2)
	b.add_child(UiKit.row("3", UiKit.PAN3, "Press conference", "On Sunday, three questions", "", press, S.day == 6 and S.pressed != S.week))
	_close_button(b)


func press(i := 0) -> void:
	if i >= 3:
		Game.S.pressed = Game.S.week
		sheet.close()
		main.hud()
		main.toast("Press conference done")
		return
	var q: Dictionary = Game.press_questions()[i]
	var b := sheet.open("Press conference", "Question %d of 3" % (i + 1), Callable(), true)
	b.add_child(UiKit.label("“%s”" % q.q, 17))
	for j in q.o.size():
		b.add_child(UiKit.row(str(j + 1), UiKit.PAN3, q.o[j][0], "", "", func():
			Game.press_answer(q.o[j][1])
			press(i + 1)))


func kit(d := {}) -> void:
	if d.is_empty():
		d = Game.S.kit.duplicate()
	var again := func(k: String, v: Variant):
		d[k] = v
		sheet.keep_scroll(kit.bind(d))
	var b := sheet.open("Kit", "Design and contrast sell shirts. A new design helps the club shop.")
	var pats := ["plain", "stripes", "hoops", "halves", "sash"]
	b.add_child(UiKit.segments(["Plain", "Stripes", "Hoops", "Halves", "Sash"], pats.find(d.pat), func(i): again.call("pat", pats[i])))
	for q in [["c1", "Base colour"], ["c2", "Second colour"], ["sh", "Shorts"]]:
		b.add_child(UiKit.head(q[1]))
		b.add_child(swatches(d[q[0]], func(c): again.call(q[0], c)))
	b.add_child(UiKit.button("Use this kit", func():
		Game.set_kit(d.pat, d.c1, d.c2, d.sh)
		main.grounds.spawn_people()
		main.grounds.rebuild()
		sheet.close()))
	_close_button(b)


static func swatches(active: String, cb: Callable) -> GridContainer:
	var g := GridContainer.new()
	g.columns = 6
	g.add_theme_constant_override("h_separation", 8)
	g.add_theme_constant_override("v_separation", 8)
	for c in Game.D.PAL:
		var x := UiKit.button("", cb.bind(c), "ghost", 40)
		for st in ["normal", "hover", "pressed", "hover_pressed"]:
			var s := UiKit.style(Color(c), 12)
			s.set_border_width_all(3 if c == active else 1)
			s.border_color = UiKit.OK if c == active else Color(1, 1, 1, 0.2)
			x.add_theme_stylebox_override(st, s)
		g.add_child(x)
	return g


# --- Matchday --------------------------------------------------------------

func lineup() -> void:
	var S := Game.S
	if S.assist:
		Game.assistant_pick()
	Game.check_lineup()
	var nx := Game.opponent()
	var b := sheet.open("%s against %s" % ["Home" if Game.home() else "Away", nx.n], "Their strength: %d" % U.jround(nx.str * 5 + 18), func(): _pick = -1)
	b.add_child(UiKit.row("A", UiKit.OK if S.assist else UiKit.PAN3, "Assistant coach picks", S.assist_why if S.assist else "Off. Tap to let Brennan decide.", "On" if S.assist else "Off", func():
		S.assist = not S.assist
		_pick = -1
		lineup()))
	var forms: Array = Game.D.FORMS.keys()
	var set_it := func(k: String, v: Variant):
		S[k] = v
		S.assist = false
		_pick = -1
		if k == "form":
			S.lineup = Game.auto_lineup()
		sheet.keep_scroll(lineup)
	b.add_child(UiKit.segments(forms, forms.find(S.form), func(i): set_it.call("form", forms[i]), 36, 13))
	b.add_child(UiKit.segments(["Defend", "Balance", "Attack"], S.tac, func(i): set_it.call("tac", i), 36))
	b.add_child(UiKit.segments(["Low press", "Normal", "High press"], S.press, func(i): set_it.call("press", i), 36))
	var board := LineupBoard.new(_pick, func(i):
		_pick = -1 if _pick == i else i
		sheet.keep_scroll(lineup))
	b.add_child(board)
	if _pick >= 0:
		b.add_child(UiKit.head("Pick a player for %s" % Game.slot_positions()[_pick]))
		for p in S.players:
			if p.id not in S.lineup and p.inj == 0:
				b.add_child(_player_row(p, func():
					S.lineup[_pick] = p.id
					S.assist = false
					_pick = -1
					sheet.keep_scroll(lineup)))
	var h := HBoxContainer.new()
	b.add_child(h)
	h.add_child(UiKit.button("Best XI", func():
		S.lineup = Game.auto_lineup()
		_pick = -1
		sheet.keep_scroll(lineup), "ghost"))
	h.add_child(UiKit.button("Kick-off", main.start_match))


func sunday() -> void:
	var S := Game.S
	var b := sheet.open("Week summary", "Week %d · %s place" % [S.week, U.ordinal(Game.position())])
	b.add_child(UiKit.label(S.last, 18, UiKit.INK, true))
	b.add_child(UiKit.head("Finances this week"))
	Game.week_finance()
	_finance_rows(b)
	b.add_child(UiKit.label("Fans %d · media %d · morale %d" % [S.fans, S.media, S.moral], 14, UiKit.MUT))
	if S.pressed != S.week:
		b.add_child(UiKit.button("Press conference", press, "ghost"))
	b.add_child(UiKit.button("Season review" if Game.matchday() >= Game.SEASON_MD else "New week", main.new_week))


func season_end() -> void:
	var r: Dictionary = Game.S.season_res
	var title: String = {"up": "Promoted!", "down": "Relegated", "stay": "Season complete"}[r.res]
	if r.champ:
		title = "Champions and promoted!" if r.res == "up" else "Champions!"
	var b := sheet.open(title, "Season %d · %s · %s place" % [r.season, Game.league_name(r.lv), U.ordinal(r.pos)], Callable(), true)
	b.add_child(UiKit.row("£", UiKit.OK, "Prize money", "Next season: %s" % Game.league_name(r.next), "+" + U.money(r.prize)))
	_table(b)
	b.add_child(UiKit.button("Start season %d" % (r.season + 1), main.new_season))


## Small pitch with the eleven. Tap a player to change him.
class LineupBoard extends Control:
	var pick: int
	var cb: Callable

	func _init(p: int, c: Callable) -> void:
		pick = p
		cb = c
		custom_minimum_size.y = 292
		mouse_filter = MOUSE_FILTER_PASS
		var pos := Game.slot_positions()
		for i in 11:
			var pl := Game.find_player(Game.S.lineup[i])
			var b := UiKit.button("%s\n%s %d" % [U.last_name(pl.name), pos[i], Game.overall(pl)], cb.bind(i), "ghost", 42)
			b.add_theme_font_size_override("font_size", 12)
			var wrong: bool = pl.pos != pos[i]
			UiKit.paint(b, UiKit.OK if i == pick else Color(UiKit.BG, 0.72), UiKit.BG if i == pick else UiKit.WARN if wrong else UiKit.INK, 10, 2, 3)
			b.size_flags_horizontal = SIZE_FILL
			add_child(b)

	func _notification(what: int) -> void:
		if what == NOTIFICATION_RESIZED:
			var f: Array = Game.D.FORMS[Game.S.form]
			var xs: Array = f.map(func(q): return q[0])
			for i in 11:
				var c: Control = get_child(i)
				c.size = Vector2(66, 40)
				var t: float = (f[i][0] - 0.05) / (xs.max() - 0.05)
				c.position = Vector2(lerpf(0, size.x - 66, clampf((f[i][1] - 0.1) / 0.8, 0, 1)), lerpf(size.y - 46, 6, t))

	func _draw() -> void:
		draw_style_box(UiKit.style(Color("#23854b"), 14), Rect2(Vector2.ZERO, size))
		var w := Color(1, 1, 1, 0.35)
		draw_arc(Vector2(size.x / 2, 0), 44, 0, PI, 24, w, 1.5, true)
		draw_rect(Rect2(size.x * 0.25, size.y - 52, size.x * 0.5, 52), w, false, 1.5)
