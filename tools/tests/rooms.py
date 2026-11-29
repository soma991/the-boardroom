import asyncio
from playwright.async_api import async_playwright
LV=['p1','i1','i4','n1','n2','e1','s1','c1']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for mode in ['light','dark']:
            ctx=await b.new_context(viewport={'width':1280,'height':900})
            prog={k:1 for k in ['p1','p2','i1','i2','i3','n1','n2','e1','e2','s1','c1']}
            await ctx.add_init_script(f"localStorage.setItem('boardroom.v5',JSON.stringify({{ui:'{mode}',fly:false,lv2:true,prog:{prog},av:{{level:'pro'}}}}))")
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
            await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(1500)
            for lv in LV:
                await pg.evaluate(f"document.querySelector('[data-lv=\"{lv}\"]')?null:null")
                await pg.evaluate("document.getElementById('home').hidden=true")
                # start via levels list
                await pg.evaluate("document.getElementById('levelsBtn').click()");await pg.wait_for_timeout(200)
                ok=await pg.evaluate(f"(()=>{{const bk=document.getElementById('subBack');if(bk)bk.click();const sid={{p:'pf',i:'inv',n:'neg',e:'ent',s:'str',c:'eco'}}['{lv}'[0]];const t=document.querySelector('[data-sub=\"'+sid+'\"],[data-s=\"'+sid+'\"]');if(t)t.click();const b=document.querySelector('[data-lv=\"{lv}\"]');if(b){{b.click();return true}}return false}})()")
                await pg.wait_for_timeout(700)
                await pg.locator('#scene').screenshot(path=f'/home/claude/tests/room_{lv}_{mode}.png')
                if not ok: print('no tile',lv)
            print(mode,errs[:3]);await ctx.close()
        await b.close()
asyncio.run(main())
