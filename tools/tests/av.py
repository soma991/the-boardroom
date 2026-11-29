import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(2500)
        await pg.click('#custBtn');await pg.wait_for_timeout(400)
        await pg.evaluate("[...document.querySelectorAll('button')].find(b=>/avatar/i.test(b.textContent)&&b.offsetParent)?.click()");await pg.wait_for_timeout(600)
        await pg.screenshot(path='/home/claude/tests/ch_avc.png');print('avatar',errs);await b.close()
asyncio.run(main())
