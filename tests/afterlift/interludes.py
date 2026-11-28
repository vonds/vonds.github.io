import os, asyncio, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
CASES=[('il_platform','terminal',12,{'ending':'cut','reclaimed':1}),('il_spring','commons',16,{'ending':'cut','il_platform':1}),('il_letters','halflight',22,{'ending':'cut','il_spring':1}),
 ('il_seed','gardens',30,{'ending':'cut','il_letters':1}),('il_arlo','halflight',36,{'ending':'cut','il_seed':1}),('il_void_house','patchwork',42,{'ending':'cut','ves1':1,'ves2':1,'ves3':1}),
 ('il_watch','bastion',50,{'ending':'cut','upIn':1}),('il_chorus','plaza',58,{'ending':'cut','upIn':1,'il_platform':1}),('il_calendar','plaza',70,{'ending':'cut','merged':1,'upIn':1})]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        for flag,area,lv,fl in (CASES if not os.environ.get('DUO_ONLY') else []):
            pg=await E.page(b, fl, errs); await pg.evaluate(f"{Q}.state().save.lvl={lv}")
            obj=await pg.evaluate("(()=>{const o=window.MeridianWorld.objective({f:window.__quest.state().save.flags,save:window.__quest.state().save,lit:()=>1,party:()=>[]});return o&&o.text})()")
            sp=await pg.evaluate(f"window.MeridianWorld.areas['{area}'].spawn")
            await pg.evaluate(f"{Q}.go('{area}',{sp[0]},{sp[1]})"); await pg.wait_for_timeout(2600); L=[]
            ok=await E.until(pg, f"!!{Q}.state().save.flags['{flag}'] && !{Q}.state().sceneOn && !{Q}.state().talking", L)
            print(flag, ok, len(L), '|', (obj or '')[:60], flush=True); await pg.close()
        # duo tech in battle
        pg=await E.page(b, {'arc_kes':1,'arc_piper':1}, errs)
        await pg.evaluate(f"(()=>{{const s={Q}.state().save; s.party.active=['kes','piper']; s.lvl=40;}})()")
        await pg.evaluate(f"{Q}.go('commons',20,10)"); await pg.wait_for_timeout(2500); await E.drain(pg,60)
        await pg.evaluate(f"{Q}.battle(2)"); await pg.wait_for_timeout(2500); used=False
        for i in range(200):
            s=await pg.evaluate(f"(()=>{{const B={Q}.state().B; if(!B) return null; return [B.phase,B.menu,(B.list||[]).map(o=>o.label),B.actor&&B.actor.id]}})()")
            if not s: break
            if s[0]=='menu' and s[1]=='ally' and 'Late Edition' in s[2] and not used:
                await pg.evaluate(f"{Q}.state().B.list.filter(o=>o.label=='Late Edition')[0].fn()"); used=True; await pg.wait_for_timeout(1500)
                print('duo log', await pg.evaluate("document.querySelector('.rpg-title')?document.querySelector('.rpg-title').textContent:''")); continue
            if s[0]=='menu': await pg.evaluate(f"(()=>{{const B={Q}.state().B; B.foes.forEach(f=>f.hp=Math.min(f.hp,999999))}})()"); await pg.evaluate(f"{Q}.press('a')"); await pg.wait_for_timeout(200); await pg.evaluate(f"{Q}.press('a')")
            if s[0]=='type': await pg.fill('.rpg-term input','ls'); await pg.press('.rpg-term input','Enter')
            await pg.wait_for_timeout(250)
            if used: break
        print('duo used', used); print('errors', errs); await b.close()
asyncio.run(main())
