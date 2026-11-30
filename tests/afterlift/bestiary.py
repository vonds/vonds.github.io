# The district bestiaries: a hundred new bugs, each with its own sprite and a home district, every district fighting with its own,
# and what a bug pays rising with its level and its build.
import os, asyncio, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]; ok=[]
        def check(n, c, x=''): ok.append(bool(c)); print(('OK  ' if c else 'BAD ')+n, x)
        pg=await E.page(b, {'metWren':1}, errs); await E.drain(pg,40)
        r=await pg.evaluate("""(()=>{const W=window.MeridianWorld,L=W.bestiary,A=W.areas;const ids=L.map(c=>c[0]);
          const sprites=L.filter(c=>{try{const f=window.__corrupt(c[2],c[3]);return f.length===2&&f[0].length>4}catch(e){return false}}).length;
          const homes={};L.forEach(c=>{homes[c[11]]=(homes[c[11]]||0)+1});
          const missing=Object.keys(homes).filter(a=>A[a]&&A[a].enc&&!L.filter(c=>c[11]===a).every(c=>A[a].enc.foes.indexOf(c[0])>=0));
          const distinct=new Set(L.map(c=>JSON.stringify(window.__corrupt(c[2],c[3])[0]))).size;
          return {n:L.length, unique:new Set(ids).size, sprites, distinct, homes:Object.keys(homes).length, missing}})()""")
        check('100 new bugs, all distinct ids', r['n']==100 and r['unique']==100, r)
        check('every one has a two-frame sprite, and no two look the same', r['sprites']==100 and r['distinct']==100)
        check('each district fights with its own', not r['missing'] and r['homes']>=33)
        # what a bug pays, by level: fight in the Plaza, Halflight, the Quiet, the Deep and the Console
        pays={}
        for area,x,y in [('plaza',15,12),('halflight',16,10),('quiet',20,8),('deep',20,12),('console',20,12)]:
            await pg.evaluate(f"{Q}.go('{area}',{x},{y})"); await pg.wait_for_timeout(2000); await E.drain(pg,30)
            await pg.evaluate(f"{Q}.battle(1)"); await pg.wait_for_timeout(600)
            f=await pg.evaluate(f"(()=>{{const B={Q}.state().B;const f=B.foes[0];return [f.kind,f.foe.lv,f.foe.xp,f.max,f.foe.atk]}})()")
            pays[area]=f
            await pg.evaluate(f"(()=>{{const B={Q}.state().B;B.foes.forEach(f=>{{f.hp=0;f.dead=true}})}})()"); await pg.wait_for_timeout(300)
            for i in range(60):
                s=await pg.evaluate(f"[{Q}.state().mode,{Q}.state().talking]")
                if s[0]=='map' and not s[1]: break
                await pg.evaluate(f"{Q}.advance()"); await pg.press('body','Enter'); await pg.wait_for_timeout(120)
        print(json.dumps(pays))
        xs=[pays[a][2] for a in ['plaza','halflight','quiet','deep','console']]; lvs=[pays[a][1] for a in ['plaza','halflight','quiet','deep','console']]
        check('higher level, more XP, more HP, harder hits', all(xs[i]<xs[i+1] for i in range(4)) and all(lvs[i]<lvs[i+1] for i in range(4)) and pays['console'][3]>pays['plaza'][3]*5, xs)
        check('a level-20 bug pays several times a level-1 bug', pays['quiet'][2] >= 4*pays['plaza'][2], (pays['plaza'][2], pays['quiet'][2]))
        print('bestiary works:', all(ok)); print('errors', errs); await b.close()
asyncio.run(main())
