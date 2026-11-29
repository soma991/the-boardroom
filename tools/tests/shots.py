import asyncio,base64,json,sys
from playwright.async_api import async_playwright
POSES=json.load(open('/home/claude/tests/poses.json'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':1280,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(4000)
        for name,o in POSES.items():
            url=await pg.evaluate(f"City.shot({json.dumps(o)})")
            open(f'/home/claude/shots/{name}.png','wb').write(base64.b64decode(url.split(',')[1]))
        print(errs);await b.close()
asyncio.run(main())
