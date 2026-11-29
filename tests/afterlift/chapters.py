import os, asyncio, sys
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        # five landmarks lit: Corvin calls, then the east gate opens; chapter cards show along the way
        pg=await E.page(b, {'metWren':1}, errs)
        await pg.evaluate("window.__chaptersOff=false")
        await pg.evaluate(f"(()=>{{const s={Q}.state().save; s.lit={{spire:1,archive:1,ledger:1,wagon:1,exit0:1}}; s.lvl=6; s.flags.chap=1;}})()")
        await pg.evaluate(f"{Q}.go('plaza',15,9)"); await pg.wait_for_timeout(2500)
        L=[]; cards=[]
        for k in range(10):
            await E.walk(pg)
            for i in range(80):
                c=await pg.evaluate("(()=>{const e=document.querySelector('.rpg-chap.on');return e?e.querySelector('b').textContent:''})()")
                if c and c not in cards: cards.append(c)
                tx=await pg.evaluate("document.querySelector('.rpg-msg p')?document.querySelector('.rpg-msg p').textContent:''")
                if tx and (not L or L[-1]!=tx): L.append(tx)
                await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(120)
            f=await pg.evaluate(f"{Q}.state().save.flags")
            if f.get('ev_gate'): break
        print('cv1', f.get('cv1'), 'gate', f.get('ev_gate'), 'chap', f.get('chap'), 'cards', cards)
        print('first corvin line:', next((x[:90] for x in L if 'Corvin' in x or 'Board' in x), None))
        # Void does not show up before the first act ends
        pg2=await E.page(b, {'metWren':1}, errs)
        await pg2.evaluate(f"{Q}.state().save.lvl=12")
        await pg2.evaluate(f"{Q}.go('patchwork',10,10)"); await pg2.wait_for_timeout(2500); await E.walk(pg2); await E.drain(pg2,80)
        print('void before act one ends:', bool(await pg2.evaluate(f"{Q}.state().save.flags.ves1")))
        j=await pg.evaluate("window.MeridianWorld.chapterNow({f:window.__quest.state().save.flags,save:window.__quest.state().save,lit:k=>!!window.__quest.state().save.lit[k]})")
        print('journal now:', j['num'], j['title'], '|', j['q'])
        print('errors', errs); await b.close()
asyncio.run(main())
