import os, asyncio, json
from playwright.async_api import async_playwright
Q="window.__quest"
ALL=['kes','odessa','moth','rook','piper','sable','juni','ves']
async def page(b, flags, errs):
    pg=await b.new_page(viewport={'width':1200,'height':900}); pg.on('pageerror',lambda e: errs.append(str(e)+(e.stack or '')[:300]))
    await pg.route('**/*',lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())
    await pg.goto('http://localhost:8771/?c=2'); await pg.wait_for_timeout(1200)
    await pg.evaluate("window.VondsPick('afterlift')"); await pg.wait_for_timeout(3500)
    await drain(pg, 200)
    await pg.evaluate(f"(()=>{{const s={Q}.state(); s.save.lvl=100; s.save.met=true; Object.assign(s.save.flags,{json.dumps(flags)}); s.save.party={{has:{{}},active:[],hp:{{}}}}; {json.dumps(ALL)}.forEach(k=>s.save.party.has[k]=1); s.save.party.active={json.dumps(ALL[:3])};}})()")
    return pg
async def drain(pg, n, log=None, puzzle=None):
    idle=0
    for i in range(n):
        s=await pg.evaluate(f"(()=>{{const s={Q}.state();return [!!(s.talking||s.sceneOn||s.fade), !!s.PZ]}})()")
        if s[1] and puzzle: await pg.evaluate(f"{Q}.puzzle({json.dumps(puzzle)})"); await pg.wait_for_timeout(400); continue
        if not s[0]:
            idle+=1
            if idle>10: return
        else: idle=0
        if log is not None:
            tx=await pg.evaluate("document.querySelector('.rpg-msg p')?document.querySelector('.rpg-msg p').textContent:''")
            if tx and (not log or log[-1]!=tx): log.append(tx)
        await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(110)
async def walk(pg):
    for d in ['right','left','down','up','left','right','up','down']:
        await pg.evaluate(f"{Q}.press('{d}')"); await pg.wait_for_timeout(260); await pg.evaluate(f"{Q}.release('{d}')"); await pg.wait_for_timeout(450)
        if await pg.evaluate(f"!!{Q}.state().talking || {Q}.state().sceneOn"): return
async def until(pg, cond, L, puzzle=None):
    for k in range(6):
        await walk(pg); await drain(pg, 250, L, puzzle)
        if await pg.evaluate(cond): return True
        print('  retry', k, await pg.evaluate(f"(()=>{{const s={Q}.state();return [s.area,s.me.x,s.me.y,s.talking,s.sceneOn,s.fade,s.mode]}})()"), flush=True)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        pg=await page(b, {'eolboss':1,'merged':1,'upIn':1,'ending':'cut','metWren':1,'vesFree':1}, errs)
        await pg.evaluate(f"{Q}.go('plaza',15,9)"); await pg.wait_for_timeout(2500); await walk(pg); L=[]; await drain(pg,300,L)
        s=await pg.evaluate(f"{Q}.state().save"); print('kes break', s['flags'].get('kesBroke'), 'kes' in s['party']['has'], L[1][:60] if len(L)>1 else L)
        await pg.evaluate(f"{Q}.go('rack',9,11)"); await pg.wait_for_timeout(2500); L=[]; await until(pg, f"!!{Q}.state().save.flags.voidSeat", L)
        s=await pg.evaluate(f"{Q}.state().save"); print('void seat', s['flags'].get('voidSeat'), s['flags'].get('voidCloser'), 'ves' in s['party']['has'], len(L))
        await pg.evaluate(f"(()=>{{const f={Q}.state().save.flags; f.lastweek=1; f.day=1;}})()")
        await pg.evaluate(f"{Q}.go('plaza',15,9)"); await pg.wait_for_timeout(2500); L=[]; await until(pg, f"!!{Q}.state().save.flags.lwIntro", L); print('lw intro', L[-1][:90] if L else None)
        obj=await pg.evaluate("document.querySelector('.rpg-obj')?document.querySelector('.rpg-obj').textContent:''"); print('obj', obj[:120])
        for id,area in [('moth','undercroft'),('odessa','halflight'),('rook','bastion'),('sable','stacks'),('juni','observatory'),('piper','upper')]:
            sp=await pg.evaluate(f"window.MeridianWorld.areas['{area}'].spawn")
            await pg.evaluate(f"{Q}.go('{area}',{sp[0]},{sp[1]})"); await pg.wait_for_timeout(2800); L=[]; await until(pg, f"!!{Q}.state().save.flags['gone_{area}']", L)
            s=await pg.evaluate(f"{Q}.state()"); print(id, s['save']['flags'].get('gone_'+area), s['area'], s['save']['flags'].get('day'), len(L))
        s=await pg.evaluate(f"{Q}.state()"); print('at', s['area'])
        await pg.evaluate(f"{Q}.go('commons',5,5)"); await pg.wait_for_timeout(2500); await drain(pg,50); print('gone travel', await pg.evaluate(f"{Q}.state().area"))
        await pg.evaluate(f"{Q}.go('plaza',15,9)"); await pg.wait_for_timeout(2500); L=[]; await until(pg, f"!!{Q}.state().save.flags.theEnd", L, 'whoami')
        await pg.wait_for_timeout(6000); await pg.screenshot(path=os.environ.get('OUT','/tmp')+'/end.png')
        s=await pg.evaluate(f"{Q}.state().save.flags"); print('finale', s.get('finale'), 'theEnd', s.get('theEnd'), len(L)); print([x[:70] for x in L if 'whoami' in x or 'Mara' in x or 'Nothing' in x][:5])
        print('end text', await pg.evaluate("document.querySelector('.rpg-end')?document.querySelector('.rpg-end').textContent:''"))
        print('errors', errs); await b.close()
if __name__=="__main__": asyncio.run(main())
