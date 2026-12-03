# Interiors and the indoor story places, played on foot: from the street through the door, up the stairs, to the person.
# For each check, the book is set to the page that waits there, and Vee walks (key presses only) until that page starts.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from playwright.async_api import async_playwright
import qhelp
Q = 'window.__quest'
OUT = os.environ.get('OUT', '/tmp')
WALK = open(os.path.join(os.path.dirname(__file__), 'walker.js')).read()

async def walk(pg, goal, limit=600):
    for i in range(limit):
        st = await pg.evaluate(f"(()=>{{const s={Q}.state();return [s.talking||s.sceneOn, s.fade, s.mode, s.area]}})()")
        if st[0] or st[2] == 'battle': return {'started': True, 'area': st[3]}
        if st[1]: await pg.wait_for_timeout(150); continue
        r = await pg.evaluate("g => window.__walkStep(g)", goal)
        if r.get('wait'): await pg.wait_for_timeout(60); continue
        if r.get('err'): return r
        if r.get('done'):
            if r.get('face'):
                await pg.evaluate(f"{Q}.face('{r['face']}')"); await pg.evaluate(f"{Q}.interact()"); await pg.wait_for_timeout(400)
            return {'arrived': True, 'area': st[3], **r}
        await pg.evaluate(f"{Q}.press('{r['key']}')"); await pg.wait_for_timeout(200 if not r.get('door') else 120); await pg.evaluate(f"{Q}.release('{r['key']}')"); await pg.wait_for_timeout(70)
    return {'err': 'gave up', 'goal': goal}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs = []
        pg = await qhelp.page(b, {}, errs)
        await pg.evaluate('(() => {' + WALK + '\n})()')
        await pg.evaluate(f"{Q}.G.f.bk.next=null")
        for _ in range(200):
            if not await pg.evaluate(f"(()=>{{const s={Q}.state();return s.talking||s.sceneOn||s.fade||!!document.querySelector('.rpg-chap.on')}})()"): break
            await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(150)
        I = await pg.evaluate("(()=>{const I=window.MeridianWorld.interiors;return {tags:Object.fromEntries(Object.entries(I.byTag).map(([k,v])=>[k,{g:v.ground,f:v.floors,r:v.roof}])),n:I.list.length,areas:I.list.reduce((s,r)=>s+r.all.length,0)}})()")
        print('interiors:', I['n'], 'buildings,', I['areas'], 'floors and roofs', flush=True)
        ok_all = True
        # 0. every main-story objective: its place exists, and Vee can walk to it from where he comes in
        rows0 = await pg.evaluate(open(os.path.join(os.path.dirname(__file__), 'reach.js')).read())
        bad0 = [r for r in rows0 if r[3] not in ('ok', 'ok?')]
        print('every story objective reachable on foot:', 'OK (' + str(len(rows0)) + ' steps)' if not bad0 else bad0, flush=True); ok_all &= not bad0
        if not os.environ.get('STORY_ONLY'):
          # 1. every building: each floor reachable from the one below, every way in and out of every floor reachable from where Vee arrives
          bad = await pg.evaluate("""(()=>{const WD=window.MeridianWorld,A=WD.areas,out=[];
            function stampRows(a){const r=a.map.map(x=>x.split(''));(a.blds||[]).forEach(b=>{if(!b.w)return;for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)r[y][x]='X';if(b.door!=null)r[b.doorTop?b.y:b.y+b.h-1][b.x+b.door]='d';});return r;}
            function flood(id,sx,sy){const a=A[id],r=stampRows(a),npc={};(a.npcs||[]).forEach(n=>npc[n.x+','+n.y]=1);const seen={},q=[[sx,sy]];seen[sx+','+sy]=1;
              while(q.length){const p=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const x=p[0]+d[0],y=p[1]+d[1],k=x+','+y;const c=(r[y]||[])[x];if(seen[k]||c==null||'TX~pdsocFlGMr'.indexOf(c)>=0||npc[k])return;if((a.exits||{})[k]){seen[k]=1;return;}seen[k]=1;q.push([x,y]);});}
              return seen;}
            WD.interiors.list.forEach(R=>{
              const par=A[R.parent],door=R.door,out=R.out,ps=flood(R.parent,par.spawn[0],par.spawn[1]);
              if(!ps[out[0]+','+out[1]])out.push(R.name+': the door can’t be reached from the street ('+R.parent+' '+out+')');
              R.all.forEach(id=>{const a=A[id],sp=a.spawn,seen=flood(id,sp[0],sp[1]);Object.keys(a.exits).forEach(k=>{if(!seen[k])out.push(R.name+' '+a.name+': can’t reach the way out at '+k);});
                Object.keys(a.caches||{}).forEach(k=>{const p=k.split(',').map(Number);if(![[1,0],[-1,0],[0,1],[0,-1]].some(d=>seen[(p[0]+d[0])+','+(p[1]+d[1])]))out.push(a.name+': cache unreachable '+k);});
                (a.npcs||[]).forEach(n=>{if(![[1,0],[-1,0],[0,1],[0,-1]].some(d=>seen[(n.x+d[0])+','+(n.y+d[1])]))out.push(a.name+': '+n.id+' unreachable');});});
            });return out;})()""")
          print('every building: door reachable, every floor, stairs, roof and cache reachable:', 'OK' if not bad else bad[:8], flush=True); ok_all &= not bad
          # and three of them on foot, all the way up and back down
          rows = await pg.evaluate("(()=>{const L=window.MeridianWorld.interiors.list;return [L.find(r=>r.floors.length===6),L.find(r=>r.b.kind==='shack'),L.find(r=>r.b.kind==='villa')].map(r=>[r.parent,r.ground,r.roof||r.floors[r.floors.length-1],r.name,r.out])})()")
          await pg.evaluate(f"{Q}.G.f.bk.next=null")
          for parent, ground, top, name, out in rows:
              await pg.evaluate(f"{Q}.go('{parent}',{out[0]},{out[1]})"); await pg.wait_for_timeout(700); await qhelp.drain(pg, 30)
              r1 = await walk(pg, {'area': top}, 500); a1 = await pg.evaluate(f"{Q}.state().area")
              r2 = await walk(pg, {'area': parent}, 500); a2 = await pg.evaluate(f"{Q}.state().area")
              good = a1 == top and a2 == parent
              print('  on foot:', name, 'up to', top, 'and back out:', 'OK' if good else ('FAIL', r1, r2), flush=True); ok_all &= good
        # 2. the story's indoor places: set the page, start on the district's street, walk until it plays
        T = I['tags']
        await pg.evaluate(f"(()=>{{const s={Q}.state().save;s.party={{has:{{}},active:[],hp:{{}},lv:{{}},xp:{{}}}};}})()")
        cases = [
            ('c1-commons', 3, 'commons', {'area': T['kesroof']['r'], 'npc': 'kes'}, 1, 'Kes on the Calloway House roof'),
            ('c2-morning', 0, 'halflight', {'area': T['clinic']['g'], 'npc': 'odessa'}, 5, 'Odessa in the Halflight clinic'),
            ('c2-pell', 0, 'halflight', {'area': T['pelltower']['g'], 'npc': 'crew_pell'}, 7, 'Pell in the Linden Heights lobby'),
            ('c4-bakery', 0, 'commons', {'area': T['bakery']['g']}, 8, 'the Commons bakery'),
            ('c7-arlo', 0, 'halflight', {'area': T['hester']['f'][1]}, 36, 'Hester’s flat in Harrow Court'),
            ('c12-day3', 0, 'halflight', {'area': T['pelltower']['r'], 'anyRoof': 'halflight'}, 60, 'a Halflight rooftop (any)'),
        ]
        for page, seg, start, goal, lv, label in cases:
            pg2 = await qhelp.page(b, {}, errs)   # a fresh visit for each, so nothing from the last page is still playing
            await pg2.evaluate('(() => {' + WALK + '\n})()')
            await pg2.evaluate(f"(()=>{{const s={Q}.state().save;s.party={{has:{{}},active:[],hp:{{}},lv:{{}},xp:{{}}}};}})()")
            await pg2.evaluate(f"{Q}.G.f.bk.next=null")
            quiet = 0
            for _ in range(200):   # whatever the opening was doing, let it finish (chapter cards take a few seconds), and stay quiet a while
                busy = await pg2.evaluate(f"(()=>{{const s={Q}.state();return s.talking||s.sceneOn||s.fade||!!document.querySelector('.rpg-chap.on')}})()")
                quiet = 0 if busy else quiet + 1
                if quiet > 12: break
                if busy: await pg2.evaluate(f"{Q}.advance()")
                await pg2.wait_for_timeout(150)
            await pg2.evaluate(f"(()=>{{const G={Q}.G,bk=G.f.bk;bk.next='{page}';bk.seg={seg};G.save.lvl=Math.max(G.save.lvl,{lv});}})()")
            sp = await pg2.evaluate(f"window.MeridianWorld.areas['{start}'].spawn")
            await pg2.evaluate(f"{Q}.go('{start}',{sp[0]},{sp[1]})"); await pg2.wait_for_timeout(1000)
            early = await pg2.evaluate(f"(()=>{{const s={Q}.state();return s.talking||s.sceneOn||!!document.querySelector('.rpg-chap.on')}})()")
            obj = await pg2.evaluate("(()=>{const o=window.MeridianWorld.objective(window.__quest.G);return o&&o.text})()")
            r = await walk(pg2, goal)
            started = False
            for _ in range(60):   # the page may open with its chapter card
                if await pg2.evaluate(f"(()=>{{const s={Q}.state();return s.talking||s.sceneOn||s.mode==='battle'||!!document.querySelector('.rpg-chap.on')}})()"): started = True; break
                await pg2.wait_for_timeout(200)
            where = await pg2.evaluate(f"{Q}.state().area")
            await pg2.wait_for_timeout(5800)
            el = await pg2.query_selector('.rpg-scr'); await el.screenshot(path=f"{OUT}/interior_{page}.png")
            good = started and not early
            print('  ', label, ':', 'OK' if good else 'FAIL', '|', where, '|', (obj or '')[:90], '' if good else ('started on the street' if early else r), flush=True)
            ok_all &= bool(good)
            await pg2.close()
        e2 = [e for e in errs if 'net::' not in e and 'willReadFrequently' not in e][:6]
        print('errors:', e2 if e2 else 'none'); ok_all &= not e2
        print(('PASS' if ok_all else 'FAIL') + ' interiors')
        await b.close()
asyncio.run(main())
