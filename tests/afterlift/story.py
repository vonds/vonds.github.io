# The rewritten spine: chapters made of missions, and the six choices that matter, each one reached in play and remembered at the end.
import os, asyncio, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
async def flags(pg, **kw): await pg.evaluate(f"(()=>{{Object.assign({Q}.state().save.flags,{json.dumps(kw)})}})()")
async def lit(pg, *ids): await pg.evaluate(f"(()=>{{const s={Q}.state().save;{json.dumps(list(ids))}.forEach(k=>s.lit[k]=1)}})()")
async def until(pg, cond, L, puzzle=None):   # like ending.until, but wins any fight the scene starts
    for k in range(40):
        if await pg.evaluate(cond): return True
        if await pg.evaluate(f"{Q}.state().mode")=='battle':
            await pg.evaluate(f"{Q}.winNow()"); await pg.wait_for_timeout(300)
            for i in range(80):
                if await pg.evaluate(f"{Q}.state().mode")!='battle': break
                await pg.evaluate(f"{Q}.advance()"); await pg.press('body','Enter'); await pg.wait_for_timeout(100)
        if not await pg.evaluate(f"!!({Q}.state().talking||{Q}.state().sceneOn)"): await E.walk(pg)
        await E.drain(pg, 25, L, puzzle)
    return await pg.evaluate(cond)
async def settle(pg, L):   # let the rest of the scene play out before moving on
    for k in range(6):
        await E.drain(pg, 60, L)
        if not await pg.evaluate(f"!!({Q}.state().talking||{Q}.state().sceneOn)"): return
async def go(pg, a, x, y): await pg.evaluate(f"{Q}.go('{a}',{x},{y})"); await pg.wait_for_timeout(2200)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]; ok=[]
        def check(n, c, x=''): ok.append(bool(c)); print(('OK  ' if c else 'BAD ')+n, x, flush=True)
        pg=await E.page(b, {'metWren':1}, errs); await E.drain(pg,40)
        await pg.evaluate("Object.values(window.MeridianWorld.areas).forEach(a=>{if(a.enc)a.enc.rate=0})")   # no random fights while we walk the story
        # chapters are made of missions: finishing chapter one's six moves the card on
        cn=await pg.evaluate("window.MeridianWorld.chapterNow(window.__quest.__G||{f:window.__quest.state().save.flags,save:window.__quest.state().save,inParty:()=>true,party:()=>[]})")
        await flags(pg, deeds=1, lioDone=1, bramDone=1, commonsWins=3, met_kes=1); await lit(pg, 'ledger')
        await go(pg,'plaza',15,12); await E.drain(pg,40)
        box=await pg.evaluate("document.querySelector('.rpg-obj')?document.querySelector('.rpg-obj').textContent:''")
        ch=await pg.evaluate(f"window.MeridianWorld.chapterNow({{f:{Q}.state().save.flags,save:{Q}.state().save,inParty:k=>!!{Q}.state().save.party.has[k],party:()=>[]}}).title")
        check('chapter two after chapter one’s missions, with a count', 'of 6' in box and ch=='Lights Back On', (ch, box[:90]))
        # 1. the Reclaimer's list
        await lit(pg,'wagon','exit0','keep'); await flags(pg, cv1=1, audit=1)
        await go(pg,'terminal',7,12); L=[]
        await until(pg, f"!!{Q}.state().save.flags.listChoice", L); await settle(pg, L)
        f=await pg.evaluate(f"{Q}.state().save.flags"); check('the list: read or burn', f.get('listChoice') in ('read','burn') and f.get('reclaimed'), f.get('listChoice'))
        # 2. Void's offer in the Stacks
        await flags(pg, ending='keep', ves1=1); await go(pg,'stacks',10,10); L=[]
        await until(pg, f"!!{Q}.state().save.flags.housesChoice", L); await settle(pg, L)
        f=await pg.evaluate(f"{Q}.state().save.flags"); check('the empty houses', f.get('housesChoice') in ('give','fight'), f.get('housesChoice'))
        # 3. the Deep: Void's truth, then Mara's file
        await go(pg,'deep',20,14); L=[]; await until(pg, f"!!{Q}.state().save.flags.ves3", L); await settle(pg, L)
        f=await pg.evaluate(f"{Q}.state().save.flags"); check('Void tells Vee what he is', f.get('ves3'), len(L))
        await go(pg,'deep',8,5); L=[]; await until(pg, f"!!{Q}.state().save.flags.maraChoice", L); await settle(pg, L)
        f=await pg.evaluate(f"{Q}.state().save.flags"); check('Mara’s memories', f.get('maraChoice') in ('take','leave') and any('Mara Quell' in x for x in L), f.get('maraChoice'))
        await pg.evaluate(f"{Q}.talkTo('wren')"); L=[]; await E.drain(pg,60,L)
        check('Wren knew', any('knew' in x.lower() or 'mara.' in x.lower() for x in L), (L[0][:60] if L else None))
        print('  state', await pg.evaluate(f"(()=>{{const s={Q}.state();return [s.area,s.mode,s.talking,s.sceneOn,s.fade, document.querySelector('.rpg-msg')&&document.querySelector('.rpg-msg').textContent.slice(0,60)]}})()"))
        # 4. who climbs
        await flags(pg, watchdog=1)
        gate=await pg.evaluate("(()=>{const b=window.MeridianWorld.areas.anchor.blds.find(q=>q.kind==='gate');return [b.x+b.door, b.doorTop?b.y:b.y+b.h-1, !!b.doorTop]})()")
        await go(pg,'anchor',gate[0], gate[1]+(-1 if gate[2] else 1)); await E.drain(pg,30)
        await pg.evaluate(f"{Q}.face('{'down' if gate[2] else 'up'}')"); await pg.evaluate(f"{Q}.interact()"); await pg.wait_for_timeout(300); L=[]; await E.drain(pg,60,L)
        print('  state2', await pg.evaluate(f"(()=>{{const s={Q}.state();return [s.area,s.me.x,s.me.y,s.me.dir,s.mode,s.talking,s.sceneOn]}})()"), gate, L[:2])
        f=await pg.evaluate(f"{Q}.state().save.flags"); check('who climbs', isinstance(f.get('climbers'), list), f.get('climbers'))
        # 5. Void, at the end of the road
        await flags(pg, merged=1, upIn=1, corvinDown=1, sorter=1); await go(pg,'firmware',6,13); L=[]
        await until(pg, f"!!{Q}.state().save.flags.voidChoice", L); await settle(pg, L)
        f=await pg.evaluate(f"{Q}.state().save.flags"); check('Void: walk, merge or let go', f.get('voidChoice') in ('release','merge','delete'), f.get('voidChoice'))
        # 6. what to tell the city, then the ending remembers all of it
        await flags(pg, wrenTold=1, eolboss=1, lastweek=1, day=1, lwIntro=1, fw_kes=1, fw_odessa=1, fw_piper=1, fw_moth=1, fw_rook=1, fw_sable=1, fw_juni=1)
        await go(pg,'plaza',15,9); await E.drain(pg,60)
        await pg.evaluate(f"{Q}.talkTo('wren')"); L=[]; await E.drain(pg,60,L)
        f=await pg.evaluate(f"{Q}.state().save.flags"); check('tell the city, or not', f.get('truthChoice') in ('tell','keep'), f.get('truthChoice'))
        await pg.evaluate(f"{Q}.talkTo('wren')"); L=[]; await until(pg, f"!!{Q}.state().save.flags.theEnd", L, 'whoami'); await settle(pg, L)
        joined=' '.join(L)
        check('the ending remembers the choices', ('read' in joined.lower() or 'burned' in joined.lower()) and ('Patchwork' in joined) and ('writing this' in joined or 'who you became' in joined), len(L))
        print('story works:', all(ok)); print('errors', errs); await b.close()
asyncio.run(main())
