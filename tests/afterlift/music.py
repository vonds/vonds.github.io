import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None, args=['--autoplay-policy=no-user-gesture-required']); errs=[]
        pg=await b.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.route('**/*',lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())
        await pg.goto('http://localhost:8771/'); await pg.wait_for_timeout(1000)
        names=await pg.evaluate("MeridianMusic.tracks"); silent=[]; lv={}
        for n in names:
            await pg.evaluate(f"MeridianMusic.enable(true); MeridianMusic.play('{n}')")
            mx=0
            for i in range(14):
                await pg.wait_for_timeout(150); mx=max(mx, await pg.evaluate("MeridianMusic.level()"))
            lv[n]=round(mx,4)
            if mx<1e-4: silent.append(n)
        print(len(lv), 'songs; silent', silent, 'errors', errs[:3]); await b.close()
asyncio.run(m())
