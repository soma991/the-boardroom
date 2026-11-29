import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for name,w,h,mob,lang in [('fp',390,844,True,'de'),('fd',1440,900,False,'en')]:
            ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob)
            await ctx.add_init_script("localStorage.setItem('boardroom.v5',JSON.stringify({ui:'light'}))")
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack))
            await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(3000)
            if lang!='en':
                await pg.evaluate(f"document.getElementById('langSel').value='{lang}';document.getElementById('langSel').dispatchEvent(new Event('change'))");await pg.wait_for_timeout(500)
            # tap a district pin
            await pg.click(".cpin[data-sid='inv']");await pg.wait_for_timeout(1200);await pg.screenshot(path=f'/home/claude/tests/{name}_district.png')
            await pg.click('#subBack');await pg.wait_for_timeout(900)
            await pg.click('#playBtn')
            for t in [400,1300,1400,1000,1200]:
                await pg.wait_for_timeout(t);await pg.screenshot(path=f'/home/claude/tests/{name}_{t}_{len(errs)}.png')
            await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/home/claude/tests/{name}_level.png')
            print(name,errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
