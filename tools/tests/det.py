import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for mode in ['light','dark']:
            ctx=await b.new_context(viewport={'width':1440,'height':900})
            await ctx.add_init_script(f"localStorage.setItem('boardroom.v5',JSON.stringify({{ui:'{mode}'}}))")
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
            await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(3500)
            await pg.screenshot(path=f'/home/claude/tests/d_map_{mode}.png')
            await pg.click(".cpin[data-sid='neg']");await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/home/claude/tests/d_neg_{mode}.png')
            print(mode,errs);await ctx.close()
        # flyover variety: same level, five seeds, three moments each
        ctx=await b.new_context(viewport={'width':960,'height':600})
        await ctx.add_init_script("localStorage.setItem('boardroom.v5',JSON.stringify({ui:'light'}))")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(3500)
        for k,(lv,sub) in enumerate([('n1','neg')]):
            await pg.evaluate(f"City.fly({{lv:{{id:'{lv}',sub:'{sub}'}},seed:{k*7+3},dark:false,kicker:'Mission',title:'Test',place:'Here',skip:'Tap'}},()=>{{}})")
            for t,ms in [('a',900),('b',1300),('c',2600)]:
                await pg.wait_for_timeout(ms);await pg.screenshot(path=f'/home/claude/tests/fv_{k}{t}.png')
            await pg.wait_for_timeout(1500)
        print('fly',errs);await b.close()
asyncio.run(main())
