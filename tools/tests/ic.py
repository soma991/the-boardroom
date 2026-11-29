import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await pg.add_init_script("localStorage.setItem('boardroom.v5',JSON.stringify({ui:'light',fly:false}))")
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(2500)
        await pg.click('#playBtn');await pg.wait_for_timeout(800)
        await pg.click('#miniBtn');await pg.wait_for_timeout(1200)
        print('mini -> map:',await pg.evaluate("!document.getElementById('home').hidden&&document.getElementById('home').classList.contains('citymode')"))
        await pg.click('#playBtn');await pg.wait_for_timeout(800);await pg.click('.top h1');await pg.wait_for_timeout(800)
        print('title -> map:',await pg.evaluate("!document.getElementById('home').hidden"),errs);await b.close()
asyncio.run(main())
