import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':1280,'height':900})
        await ctx.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('boardroom.v5',JSON.stringify({ui:'light',fly:false,lv2:true,prog:{p1:1,p2:1,i1:1,i2:1,i3:1,n1:1,n2:1,e1:1}}))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/tests/ch_home.png',clip={'x':0,'y':0,'width':1280,'height':900})
        for lv in ['e1','i1']:
            await pg.evaluate(f"(()=>{{const bk=document.getElementById('subBack');if(bk)bk.click();document.querySelector('[data-sub=\"{ {'e1':'ent','i1':'inv'}[lv] }\"]').click();document.querySelector('[data-lv=\"{lv}\"]').click()}})()")
            await pg.wait_for_timeout(800);await pg.locator('#scene').screenshot(path=f'/home/claude/tests/ch_{lv}_city.png')
            await pg.evaluate("document.getElementById('csBtn').click()");await pg.wait_for_timeout(500)
            await pg.locator('#scene').screenshot(path=f'/home/claude/tests/ch_{lv}_classic.png')
            await pg.evaluate("document.getElementById('csBtn').click()");await pg.wait_for_timeout(300)
            await pg.evaluate("document.getElementById('levelsBtn').click()");await pg.wait_for_timeout(300)
        print('label',await pg.evaluate("document.getElementById('csBtn').textContent"),await pg.evaluate("JSON.parse(localStorage.getItem('boardroom.v5')).cs"))
        await pg.evaluate("document.getElementById('custBtn').click()");await pg.wait_for_timeout(600);await pg.screenshot(path='/home/claude/tests/ch_av.png')
        print(errs);await b.close()
asyncio.run(main())
