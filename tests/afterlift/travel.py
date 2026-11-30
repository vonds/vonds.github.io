# Districts stand apart on the Sprawl: every road out leads onto the country, Vee goes in by the road on the side he walked up from,
# comes out on the side he left by, the story's locks hold at the markers, and the guidance routes through the overworld.
import os, asyncio, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
INTERIOR={'infirmary','upstream','successor','rack','console'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]; ok=[]
        pg=await E.page(b, {'metWren':1}, errs); await E.drain(pg,40)
        def check(name, cond, extra=''):
            ok.append(bool(cond)); print(('OK  ' if cond else 'BAD ')+name, extra)
        # 1. no road runs from one district straight into another
        bad=await pg.evaluate("""(()=>{const W=window.MeridianWorld,S={};W.sprawlSites.forEach(s=>S[s.id]=1);const out=[];
          Object.keys(S).forEach(id=>{const a=W.areas[id];Object.keys(a.exits||{}).forEach(k=>{const t=a.exits[k][0];if(t!=='sprawl'&&S[t])out.push(id+'->'+t)});Object.keys(a.gates||{}).forEach(k=>{const g=a.gates[k];if(g.to&&g.to[0]!=='sprawl'&&S[g.to[0]])out.push(id+'=>'+g.to[0])})});return out})()""")
        check('no district-to-district roads', not bad, bad)
        # 2. every district has a way in from each side, onto open ground
        res=await pg.evaluate("""(()=>{const W=window.MeridianWorld,out=[];W.sprawlSites.forEach(s=>{['N','S','E','W'].forEach(sd=>{const e=W.siteEntry(s.id,sd);if(!e){out.push(s.id+':'+sd+' none');return}const c=W.areas[s.id].map[e[1]][e[0]];if('TX~pdsocFlGMr'.indexOf(c)>=0)out.push(s.id+':'+sd+' blocked '+c)})});return out})()""")
        check('every way in lands on open ground', not res, res)
        # 3. walk into the Commons from the west, then from the east
        async def walk_in(site, side):
            pos=await pg.evaluate(f"(()=>{{const W=window.MeridianWorld,s=W.sprawlSites.find(q=>q.id==='{site}');return W.siteSides.outside(s,'{side}')}})()")
            await pg.evaluate(f"{Q}.go('sprawl',{pos[0]},{pos[1]})"); await pg.wait_for_timeout(1800); await E.drain(pg,30); await pg.wait_for_timeout(300)
            d={'W':'right','E':'left','N':'down','S':'up'}[side]
            await pg.evaluate(f"{Q}.press('{d}')"); await pg.wait_for_timeout(420); await pg.evaluate(f"{Q}.release('{d}')"); await pg.wait_for_timeout(1500)
            return await pg.evaluate(f"(()=>{{const s={Q}.state();return [s.area,s.me.x,s.me.y,s.me.dir, s.talking]}})()")
        st=await walk_in('commons','W'); w=await pg.evaluate("window.MeridianWorld.areas.commons.map[0].length")
        check('enter the Commons from the west, arrive on its west side', st[0]=='commons' and st[1] < w/3 and st[3]=='right', st)
        await E.drain(pg,30)
        st=await walk_in('commons','E')
        check('enter the Commons from the east, arrive on its east side', st[0]=='commons' and st[1] > w*2/3 and st[3]=='left', st)
        await E.drain(pg,30)
        # 4. leave by the north road, come out north of the marker, facing away
        nin=await pg.evaluate("window.MeridianWorld.areas.commons.roadsIn.N[0]")
        await pg.evaluate(f"{Q}.go('commons',{nin[0]},{nin[1]})"); await pg.wait_for_timeout(1800); await E.drain(pg,30); await pg.wait_for_timeout(300)
        await pg.evaluate(f"{Q}.press('up')"); await pg.wait_for_timeout(420); await pg.evaluate(f"{Q}.release('up')"); await pg.wait_for_timeout(1500)
        st=await pg.evaluate(f"(()=>{{const s={Q}.state(),c=window.MeridianWorld.sprawlSites.find(q=>q.id==='commons');return [s.area,s.me.x,s.me.y,s.me.dir,c.x,c.y]}})()")
        check('leave north, stand north of the marker facing north', st[0]=='sprawl' and st[2] < st[5] and st[3]=='up', st)
        await E.drain(pg,30)
        # 5. the Bastion stays shut until five landmarks answer
        st=await walk_in('bastion','W'); txt=await pg.evaluate("document.querySelector('.rpg-msg p')?document.querySelector('.rpg-msg').textContent:''")
        check('the Bastion turns Vee away early', st[0]=='sprawl' and 'BASTION' in txt.upper(), txt[:90])
        await E.drain(pg,30)
        await pg.evaluate(f"(()=>{{const s={Q}.state().save;['ledger','wagon','exit0','spire','archive'].forEach(k=>s.lit[k]=1)}})()")
        await pg.evaluate(f"{Q}.go('sprawl',1,1)"); await pg.wait_for_timeout(1500); await E.drain(pg,30)
        st=await walk_in('bastion','W')
        check('…and opens once they do', st[0]=='bastion', st)
        await E.drain(pg,30)
        # 6. guidance routes through the Sprawl
        await pg.evaluate(f"(()=>{{const s={Q}.state().save;s.lit={{}};}})()")
        await pg.evaluate(f"{Q}.go('commons',20,10)"); await pg.wait_for_timeout(1800); await E.drain(pg,30)
        await pg.evaluate(f"(()=>{{const s={Q}.state().save;s.flags.deeds=1;s.flags.lioDone=1;}})()"); await pg.wait_for_timeout(1500)
        box=await pg.evaluate("document.querySelector('.rpg-obj')?document.querySelector('.rpg-obj').textContent:''")
        check('the way to Halflight goes out to the Sprawl', 'out to the Sprawl, then Halflight' in box, box[-90:])
        # 7. the country's bugs follow the districts around them
        lv=await pg.evaluate("""(()=>{const W=window.MeridianWorld,S=W.areas.sprawl,f=id=>W.sprawlSites.find(q=>q.id===id);const z=(id,dx,dy)=>{const s=f(id);return S.zone(s.x+dx,s.y+dy,',').lv};return {plaza:z('plaza',0,4),commons:z('commons',0,4),bastion:z('bastion',0,4),terminal:z('terminal',0,4),deep:z('deep',0,4),anchor:z('anchor',0,4)}})()""")
        exp={'plaza':1,'commons':3,'bastion':14,'terminal':18,'deep':30,'anchor':36}
        check('Sprawl bug levels match the district nearby (within 3)', all(abs(lv[k]-exp[k])<=3 for k in exp), lv)
        print('travel works:', all(ok)); print('errors', errs); await b.close()
asyncio.run(main())
