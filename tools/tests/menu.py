import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for name,w,h,mob,mode in [('m_phone',390,844,True,'light'),('m_desk',1440,900,False,'light'),('m_phone_dark',390,844,True,'dark')]:
            ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob)
            await ctx.add_init_script(f"localStorage.setItem('boardroom.v5',JSON.stringify({{ui:'{mode}'}}))")
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
            await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(3500)
            await pg.screenshot(path=f'/home/claude/tests/{name}.png')
            if name=='m_phone':
                await pg.click('#addP');await pg.wait_for_timeout(500);await pg.screenshot(path='/home/claude/tests/m_phone_2p.png')
                await pg.click(".cpin[data-sid='inv']");await pg.wait_for_timeout(1300);await pg.screenshot(path='/home/claude/tests/m_phone_dist.png')
                await pg.click('#subBack');await pg.wait_for_timeout(900);await pg.click('#weeklyBtn');await pg.wait_for_timeout(500);await pg.screenshot(path='/home/claude/tests/m_phone_wk.png')
                await pg.click('#playBtn');await pg.wait_for_timeout(600);print('play works:',await pg.evaluate("!!document.querySelector('.cfly')||document.getElementById('home').hidden"))
            print(name,errs);await ctx.close()
        await b.close()
asyncio.run(main())
