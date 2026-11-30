# Balance check (slow, not in run_all): fights every boss at the level a player reaches it, with three companions, and prints how close it came.
# Usage: python3 tests/afterlift/balance.py [boss,boss,...] [answer accuracy 0-1]
import os, asyncio, sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
EXP={'crew_pell':7,'eraser':5,'moth':9,'ves1':11,'panic':12,'crew_dray':12,'overflow':13,'quorum':15,'crew_lux':15,'rootkit':16,'crew_null':16,'pixel':16,'gatekeeper':17,'reclaimer':18,'bitrot':18,
 'firstbug':22,'crew_gauge':22,'ves2':23,'crew_acknak':26,'dedupe':27,'zombie':27,'scheduler':27,'ves3':33,'crew_morrow':33,'rootprime':36,'crew_kessler':41,'watchdog':45,'nullptr':52,'ratchet':58,
 'crew_halcyon':63,'concierge':64,'corvin':67,'sorter':72,'ves4':80,'hypervisor':82,'crew_root':89,'eolboss':90,'wipe':100}
ONLY=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else list(EXP)
ACC=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
SETUP="""(L)=>{const PARTY=window.__simParty||['kes','odessa','rook'], WEAK=window.__simWeak;const s=window.__quest.state().save, W=window.MeridianWorld, G=W.gear;
 s.lvl=L; s.alloc=WEAK?{atk:0,def:0,hp:0,crit:0}:{atk:Math.floor((L-1)),def:Math.floor((L-1)),hp:Math.floor((L-1)),crit:0}; s.pts=0; s.school={atk:0,def:0,hp:0};
 const tier=(g)=>g.slot==='weapon'?(g.atk||0)*.75:g.slot==='armor'?(g.def||0)*.8:((g.hp||0)*.55+(g.crit||0)*120);
 const score=(g)=>g.slot==='weapon'?(g.atk||0)+(g.crit||0)*100:g.slot==='armor'?(g.def||0)+(g.hp||0)*.15:((g.hp||0)*.2+(g.crit||0)*150);
 ['weapon','armor','acc'].forEach(sl=>{let best=null;Object.keys(G).forEach(k=>{const g=G[k];if(g.slot!==sl||tier(g)>(WEAK?L*.6:L))return;if(!best||score(g)>score(G[best]))best=k;});if(best){s.eq[sl]=best;s.bag[best]=1;}});
 s.party.active=PARTY; s.party.lv={}; s.party.xp={}; s.party.hp={}; ['kes','odessa','piper','moth','rook','sable','juni','ves'].forEach(k=>{s.party.lv[k]=Math.max(1,L-1);});
 s.mp=99999; return [s.eq.weapon,s.eq.armor,s.eq.acc];}"""
async def fight(pg, bid, L):
    await pg.evaluate(f"window.__simWeak={1 if os.environ.get('WEAK') else 0}")
    await pg.evaluate(f"window.__simParty={json.dumps(os.environ.get('PARTY','kes,odessa,rook').split(','))}")
    eq=await pg.evaluate(SETUP, L)
    await pg.evaluate(f"(()=>{{const q={Q}.state(); q.save.hp=q.maxHp; for(const k in q.save.party.hp) delete q.save.party.hp[k];}})()")
    await pg.evaluate(f"{Q}.boss('{bid}')"); await pg.wait_for_timeout(1500)
    rounds=0; wrong=0; mn=100; kos=0; pm=100; t0=time.time(); res=None; i=0
    import random
    while time.time()-t0<240:
        s=await pg.evaluate(f"(()=>{{const s={Q}.state();const B=s.B;return [s.mode,B&&B.phase,s.talking, B&&B.allies?B.allies.filter(a=>a.down).length:0, Math.round(100*s.save.hp/s.maxHp), B&&B.allies?Math.round(100*(s.save.hp+B.allies.reduce((t,a)=>t+Math.max(0,a.hp),0))/(s.maxHp+B.allies.reduce((t,a)=>t+a.max,0))):100]}})()")
        if s[0]=='battle': mn=min(mn,s[4]); kos=max(kos,s[3]); pm=min(pm,s[5])
        if s[0]=='map' and not s[2]: break
        if s[2]:
            await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(40); continue
        if s[1]=='menu':
            await pg.evaluate(f"{Q}.press('a')"); await pg.wait_for_timeout(60)
            if await pg.evaluate(f"{Q}.state().B&&{Q}.state().B.phase")=='target': await pg.evaluate(f"{Q}.press('a')")
        elif s[1]=='target': await pg.evaluate(f"{Q}.press('a')")
        elif s[1]=='type':
            ans=await pg.evaluate(f"(()=>{{const B={Q}.state().B;const f=B.foes[B.target];return f.sc0.ex[0]}})()")
            if random.random()>ACC: ans='xyz'; wrong+=1
            rounds+=1
            await pg.fill('.rpg-term input',ans); await pg.press('.rpg-term input','Enter')
        await pg.wait_for_timeout(60)
    st=await pg.evaluate(f"(()=>{{const s={Q}.state();return {{ko:!!document.querySelector('.rpg-ko.on'), hp:Math.round(100*s.save.hp/s.maxHp), mode:s.mode, party:Object.keys(s.save.party.hp).map(k=>k+':'+s.save.party.hp[k])}}}})()")
    return 'rounds',rounds,'minHP%',mn,'partyHP%',pm,'allyKO',kos,'lost' if st['ko'] else 'won', eq, round(time.time()-t0)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        pg=await E.page(b, {}, errs)
        await pg.evaluate(f"{Q}.go('plaza',15,12)"); await pg.wait_for_timeout(2000); await E.drain(pg,40)
        for bid in ONLY:
            r=await fight(pg,bid,EXP[bid]); print(bid, EXP[bid], r, flush=True)
            if r[7]=='lost':
                await pg.reload(); await pg.wait_for_timeout(1500); pg2=pg
                await pg.evaluate("window.VondsPick('afterlift')"); await pg.wait_for_timeout(3000); await E.drain(pg,100)
        print('errors',errs); await b.close()
asyncio.run(main())
