# The objective box and the map say exactly what to do inside each district, step by step.
import os, asyncio, sys
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q; OUT=os.environ.get('OUT','/tmp')
async def at(pg, area, x, y, flags):
    await pg.evaluate(f"(()=>{{Object.assign({Q}.state().save.flags,{flags})}})()")
    await pg.evaluate(f"{Q}.go('{area}',{x},{y})"); await pg.wait_for_timeout(2300); await E.drain(pg,40); await pg.wait_for_timeout(1000)
    box=await pg.evaluate("document.querySelector('.rpg-obj')?document.querySelector('.rpg-obj').textContent:''")
    m=[x for x in await pg.evaluate(f"{Q}.marks()") if x['goal']]
    return box, m
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        pg=await E.page(b, {}, errs); await E.drain(pg,40)
        ok=[]
        cases=[('commons',20,10,"{metWren:1}",'Okoye','okoye'),
               ('commons',20,10,"{deeds:1}",'Lio','lio'),
               ('commons',20,10,"{lioDone:1}",'Halflight',None),
               ('halflight',16,10,"{}",'cache in Halflight','place'),
               ('commons',20,10,"{bramDone:1}",'fairground',None),
               ('commons',20,10,"{commonsWins:3}",'Show Okoye','okoye'),
               ('commons',20,10,"{passport:1}",'Ledger Hall','place')]
        for c in cases:
            box,m=await at(pg,*c[:4])
            good=c[4] in box and (c[5] is None or any((x.get('id')==c[5]) or (c[5]=='place' and x['kind']=='place') for x in m))
            ok.append(good); print('OK ' if good else 'BAD', c[0], c[3], '|', box[:140], m)
        await pg.screenshot(path=OUT+'/guide_commons.png')
        await pg.evaluate(f"(()=>{{{Q}.state().save.lit.ledger=1; {Q}.state().save.lit.wagon=1}})()")
        box,m=await at(pg,'undercroft',13,19,"{kade:1}"); g=('BOOT' in box and len(m)==1); ok.append(g); print('OK ' if g else 'BAD','undercroft',box[:120],m)
        await pg.evaluate(f"(()=>{{const s={Q}.state().save; ['exit0','keep'].forEach(k=>s.lit[k]=1)}})()")
        box,m=await at(pg,'terminal',3,12,"{cv1:1}"); g=('platform' in box and len(m)==1); ok.append(g); print('OK ' if g else 'BAD','terminal',box[:120],m)
        print('all steps guided:', all(ok)); print('errors', errs); await b.close()
asyncio.run(main())
