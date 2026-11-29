import asyncio
from playwright.async_api import async_playwright
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader']
async def newpg(b,w=390,h=844,mob=True,ls="{ui:'dark'}",rm=False,block=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob,reduced_motion='reduce' if rm else 'no-preference')
    await ctx.add_init_script(f"localStorage.setItem('boardroom.v5',JSON.stringify({ls}))")
    if block: await ctx.route('**/three.min.js',lambda r:r.abort())
    pg=await ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(e.stack))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(2500);return pg
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
        # 1 night flyover frame + level, then debrief path via openHome
        pg=await newpg(b);await pg.click('#playBtn');await pg.wait_for_timeout(4300);await pg.screenshot(path='/home/claude/tests/r_night.png')
        await pg.wait_for_timeout(2500);print('level started:',await pg.evaluate("document.getElementById('home').hidden"),'mini:',await pg.evaluate("!!document.querySelector('#miniBtn svg')"))
        await pg.click('#miniBtn');await pg.wait_for_timeout(300);print('pop:',await pg.evaluate("document.getElementById('popX').textContent"))
        await pg.evaluate("document.getElementById('levelsBtn').click()");await pg.wait_for_timeout(1200);await pg.screenshot(path='/home/claude/tests/r_back.png')
        print('back home citymode:',await pg.evaluate("document.getElementById('home').classList.contains('citymode')"),pg.errs)
        # 2 list view toggle + persistence
        await pg.click('#subBack');await pg.wait_for_timeout(500);await pg.click('#listBtn');await pg.wait_for_timeout(500)
        print('list mode:',await pg.evaluate("!document.getElementById('home').classList.contains('citymode')&&!!document.querySelector('.stiles')"),await pg.evaluate("JSON.parse(localStorage.getItem('boardroom.v5')).lv2"))
        await pg.screenshot(path='/home/claude/tests/r_list.png')
        # 3 flyover off -> immediate start
        pg=await newpg(b,ls="{ui:'light',fly:false}");await pg.click('#playBtn');await pg.wait_for_timeout(300)
        print('fly off direct start:',await pg.evaluate("document.getElementById('home').hidden"),'no overlay:',await pg.evaluate("!document.querySelector('.cfly')"),pg.errs)
        # 4 pass and play: fly then pass screen
        pg=await newpg(b,ls="{ui:'light',setup:[{name:'',av:{}},{name:'Bo',av:{}}]}")
        await pg.click('#playBtn');await pg.wait_for_timeout(1000);await pg.click('.cfly');await pg.wait_for_timeout(1500)
        print('mp pass screen:',await pg.evaluate("!document.getElementById('pass').hidden"),pg.errs)
        # 5 reduced motion
        pg=await newpg(b,rm=True,ls="{ui:'light'}");await pg.click('#playBtn');await pg.wait_for_timeout(700);await pg.screenshot(path='/home/claude/tests/r_rm.png');await pg.wait_for_timeout(1500)
        print('reduced motion started:',await pg.evaluate("document.getElementById('home').hidden"),pg.errs)
        # 6 3D blocked -> list fallback
        pg=await newpg(b,block=True,ls="{ui:'light'}");await pg.wait_for_timeout(500)
        print('fallback list:',await pg.evaluate("!document.getElementById('home').classList.contains('citymode')&&!!document.querySelector('.stiles')"),await pg.evaluate("document.getElementById('viewBtn').hidden"),pg.errs)
        await pg.click('#playBtn');await pg.wait_for_timeout(300);print('fallback plays:',await pg.evaluate("document.getElementById('home').hidden"))
        # 7 languages: strings present
        print(await pg.evaluate("['en','pt','es','fr','de'].map(k=>['cMission','cSkip','cFly','cList','cMap','pickMap','cHere','cCity','cNext','cHint','cOn','cOff'].filter(x=>!UI[k][x]).join(',')||k+' ok').join(' | ')"))
        await b.close()
asyncio.run(main())
