import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':1280,'height':900});await ctx.grant_permissions(['clipboard-read','clipboard-write'])
        await ctx.add_init_script("if(!sessionStorage.k){sessionStorage.k=1;localStorage.setItem('boardroom.v5',JSON.stringify({ui:'light',fly:false}))}")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(2500)
        await pg.click('#playBtn');await pg.wait_for_timeout(1500)
        for i in range(80):
            if await pg.evaluate("!!document.getElementById('chBtn')&&!document.getElementById('end').hidden"):break
            await pg.evaluate("""(()=>{const vis=e=>e&&e.offsetParent!==null&&!e.disabled;
              const c=[...document.querySelectorAll('#hand button, #hand [role=button], #hand .card')].find(vis);if(c){c.click();return}
              const g=[...document.querySelectorAll('.overlay:not([hidden]) button.go, #bubble button, button.go')].find(vis);if(g)g.click()})()""")
            await pg.wait_for_timeout(700)
        print('debrief:',await pg.evaluate("!document.getElementById('end').hidden"))
        await pg.click('#chBtn');await pg.wait_for_timeout(300)
        link=await pg.evaluate("document.getElementById('chCode').value");print('link:',link[:70],'…')
        print('box:',await pg.evaluate("document.getElementById('chBox').innerText"))
        await pg.click('#chCopy');await pg.wait_for_timeout(400)
        print('clip:',(await pg.evaluate("navigator.clipboard.readText()"))[:120])
        # the friend opens the link on a fresh device
        f=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        fp=await f.new_page();fp.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await fp.goto(link.replace('https://soma991.github.io/the-boardroom/','http://localhost:8765/index.html'));await fp.wait_for_timeout(3000)
        print('friend dialog open:',await fp.evaluate("!document.getElementById('codeDlg').hidden"),'| msg:',(await fp.evaluate("document.getElementById('codeMsg').innerText"))[:120],'| hash cleared:',await fp.evaluate("location.hash===''"))
        await fp.screenshot(path='/home/claude/tests/friend.png')
        print(errs);await b.close()
asyncio.run(main())
