import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        pg=await ctx.new_page();pg.on('pageerror',lambda e:print('ERR',e.stack))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(2500)
        await pg.click('#addP');await pg.wait_for_timeout(300)
        print('seats',await pg.evaluate("document.querySelectorAll('.seat').length"))
        await pg.click('#playBtn');await pg.wait_for_timeout(1000);await pg.click('.cfly');await pg.wait_for_timeout(1600)
        print('pass visible',await pg.evaluate("!document.getElementById('pass').hidden"),await pg.evaluate("document.getElementById('home').hidden"))
        await pg.screenshot(path='/home/claude/tests/r_mp.png');await b.close()
asyncio.run(main())
