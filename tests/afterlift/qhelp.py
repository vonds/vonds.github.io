# Shared helpers for the browser tests: open the game with a prepared save, click through talk, walk until something starts.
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
