import os, asyncio, sys
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
CASES=[('terminal','tallyTold',{'upIn':1,'ending':'cut','merged':1}), ('halflight','hesterDone',{'vesFree':1,'met_hester':1,'ending':'cut','ves3':1}),
       ('terminal','tallyUnpacked',{'lastweek':1,'eolboss':1,'tallyTold':'truth','lwIntro':1}), ('plaza','pellWatch',{'lastweek':1,'eolboss':1,'crew_pell':1,'lwIntro':1})]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        for area,flag,fl in CASES:
            pg=await E.page(b, fl, errs); sp=await pg.evaluate(f"window.MeridianWorld.areas['{area}'].spawn")
            await pg.evaluate(f"{Q}.go('{area}',{sp[0]},{sp[1]})"); await pg.wait_for_timeout(2600); L=[]
            ok=await E.until(pg, f"!!{Q}.state().save.flags['{flag}'] && !{Q}.state().sceneOn", L)
            print(area, flag, ok, await pg.evaluate(f"{Q}.state().save.flags['{flag}']"), len(L)); await pg.close()
        pg=await E.page(b, {'lastweek':1,'eolboss':1}, errs)
        r=await pg.evaluate("(()=>{const G={f:{lastweek:1,met_gus:1},save:{wins:3}}; let out=[]; G.say=(n,l,o)=>out.push([n,l,(o||[]).map(x=>x.label)]); ['tally','gus','orrin','hester','arlo','amelie','marguerite'].forEach(k=>window.MeridianWorld.talk[k](G)); return out.map(x=>x[0]+': '+x[1][0].slice(0,50))})()")
        print('\n'.join(r)); print('errors', errs); await b.close()
asyncio.run(main())
