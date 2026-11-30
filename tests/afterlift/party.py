import os, asyncio, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        pg=await E.page(b, {}, errs)
        await pg.evaluate(f"(()=>{{const s={Q}.state().save; s.lvl=30; s.party.active=['kes','rook','odessa']; s.party.lv={{kes:20,rook:29,odessa:29,piper:5,moth:29,sable:29,juni:29,ves:29}}; s.party.xp={{}};}})()")
        await pg.evaluate(f"{Q}.go('commons',20,10)"); await pg.wait_for_timeout(2500); await E.drain(pg,40)
        await pg.evaluate(f"{Q}.boss('ves2')"); await pg.wait_for_timeout(2000)
        said=[]; rows=''
        for i in range(400):
            s=await pg.evaluate(f"(()=>{{const s={Q}.state();return [s.mode,s.B&&s.B.phase,s.talking]}})()")
            if s[0]=='map' and not s[2]: break
            if not rows and s[0]=='battle': rows=await pg.evaluate("document.querySelector('.rpg-party')?document.querySelector('.rpg-party').textContent:''")
            if s[2]:
                tx=await pg.evaluate("document.querySelector('.rpg-msg p')?document.querySelector('.rpg-msg p').textContent:''")
                if tx and tx not in said: said.append(tx)
                await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(90); continue
            if s[1]=='menu':
                await pg.evaluate(f"(()=>{{const B={Q}.state().B;B.foes.forEach(f=>{{if(!f.dead)f.hp=1}})}})()")
                await pg.evaluate(f"{Q}.press('a')"); await pg.wait_for_timeout(150)
                if await pg.evaluate(f"{Q}.state().B&&{Q}.state().B.phase")=='target': await pg.evaluate(f"{Q}.press('a')")
            if s[1]=='type': await pg.fill('.rpg-term input','ls'); await pg.press('.rpg-term input','Enter')
            await pg.wait_for_timeout(150)
        lv=await pg.evaluate(f"{Q}.state().save.party.lv")
        print('battle row shows levels:', 'Kes 20' in rows.replace('\\n',' ') or 'Kes20' in rows, rows[:80])
        print('levels after:', json.dumps(lv))
        print('level-up lines:', [x[:70] for x in said if 'reached level' in x])
        # menu card: stats and shape
        await pg.keyboard.press('x'); await pg.wait_for_timeout(400); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)
        card=await pg.evaluate("document.querySelector('.rpg-menu')?document.querySelector('.rpg-menu').textContent:''")
        print('card:', 'Best at' in card, 'SPD' in card, 'FOCUS' in card, 'XP' in card)
        await pg.screenshot(path=os.environ.get('OUT','/tmp')+'/party.png')
        print('errors', errs); await b.close()
asyncio.run(main())
