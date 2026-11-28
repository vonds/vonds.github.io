import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None); errs=[]
        pg=await b.new_page(viewport={'width':1200,'height':900}); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.route('**/*',lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())
        await pg.goto('http://localhost:8771/?title=1'); await pg.wait_for_timeout(1000)
        await pg.evaluate("localStorage.setItem('vonds-quest', JSON.stringify({met:true,lvl:23,area:'commons',x:20,y:10,flags:{},items:{},seen:{},lit:{}}))")
        await pg.reload(); await pg.wait_for_timeout(1000)
        await pg.evaluate("window.VondsPick('afterlift')"); await pg.wait_for_timeout(2500)
        print('sel', await pg.evaluate("document.querySelector('.rpg-title-scr button.on').textContent"))
        await pg.screenshot(path='/tmp/t1.png'); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/t2.png')
        print('confirm sel', await pg.evaluate("document.querySelector('.rpg-title-scr button.on').textContent"))
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)   # No
        print('back', await pg.evaluate("document.querySelector('.rpg-title-scr button.on').textContent"), await pg.evaluate("!!localStorage.getItem('vonds-quest')"))
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1500)
        print('continued', await pg.evaluate("!document.querySelector('.rpg-title-scr')"), await pg.evaluate("window.__quest.state().area"))
        await pg.goto('http://localhost:8771/?title=1'); await pg.wait_for_timeout(1000)
        await pg.evaluate("window.VondsPick('afterlift')"); await pg.wait_for_timeout(2500)
        await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2500)
        print('wiped', await pg.evaluate("localStorage.getItem('vonds-quest')"), await pg.evaluate("document.querySelector('.rpg-title-scr') && document.querySelector('.rpg-title-scr').textContent.slice(0,60)"))
        print(errs); await b.close()
asyncio.run(m())
