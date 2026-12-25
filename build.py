import json,os,re,subprocess
d=os.path.dirname(os.path.abspath(__file__))+'/'
parts=['a_head.html','b_css_match.html','c_core.js','d_world.js','d2_town.js','e_chars.js','f_ui.js','g_actions.js','h_match.js','i_mview.js','k_nav.js','l_club.js','m_cine.js','n_life.js','p_drills.js','q_build.js','x_stadium.js','r_tree.js','s_perf.js','u_menu.js','v_eggs.js','w_transfer.js','z_sound.js','z_rivals.js','z_deadline.js','z_promises.js','z_wonderkid.js','z_trophies.js','z_club.js','y_ride.js','z_grounds.js','z_matchday.js','z_commercial.js','z_fanclub.js','z_leisure.js','z_backroom.js','z_shop.js','z_balance.js','z_treeskin.js','z_lineup2.js','z_analyst.js','z_autoskip.js','z_hints.js','z_nextskip.js','z_pactions.js','z_statlook.js','z_wizard.js','z_gfx_light.js','z_gfx_nature.js','z_gfx_build.js','z_gfx_chars.js','z_arch.js','z_look.js','z_control.js','z_secure.js','z_airport.js','z_staffhub.js','z_week.js','z_flow.js','z_season.js','z_lineup3.js','z_mini.js','z_snow.js','z_bus.js','z_crest.js','z_women.js','z_stats.js','z_squad.js','z_people.js','z_dayclock.js','j_main.js']
s=''.join(open(d+p).read() for p in parts)+'\n</script>\n</body>\n</html>\n'
# languages and start screen come first in the body, so they show before three.js and the game load
langs={f[:-5]:json.load(open(d+'lang/'+f,encoding='utf-8')) for f in sorted(os.listdir(d+'lang')) if f.endswith('.json')}
lang=open(d+'0_lang.js').read().replace('/*DICT*/{}',json.dumps(langs,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
three=re.search(r'<script src="[^"]*three[^"]*"></script>\n',s).group(0)
s=s.replace(three,'',1).replace('<body>\n','<body>\n<script>\n'+lang+'</script>\n'+open(d+'0_intro.html').read()+three,1)
# version in the game menu: 1.<number of commits> · commit · date
def git(*a):
    try: return subprocess.run(['git',*a],cwd=d,capture_output=True,text=True,check=True).stdout.strip()
    except (OSError,subprocess.CalledProcessError): return ''
n=git('rev-list','--count','HEAD'); ver=f"1.{n} · {git('log','-1','--format=%h · %cs','--abbrev=7')}" if n else 'dev'
assert '@@VERSION@@' in s; s=s.replace('@@VERSION@@',ver)
open(d+'index.html','w').write(s)
js=''.join(open(d+p).read() for p in parts[2:])
open('/tmp/'+os.path.basename(d.rstrip('/'))+'.js','w').write(js)
print(len(s),'version',ver)
