import os, asyncio, sys
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q; OUT=os.environ.get('OUT','/tmp')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        pg=await E.page(b, {}, errs)
        await E.drain(pg,40); await pg.wait_for_timeout(800)
        # a fresh start: Wren has never been met, so she should carry the goal arrow
        m=await pg.evaluate(f"{Q}.marks()")
        print('plaza marks:', m)
        print('wren is the goal:', any(x['goal'] and x.get('id')=='wren' for x in m))
        await pg.screenshot(path=OUT+'/radar_plaza.png')
        # after meeting Wren: the Ledger Hall door in the Commons is where the story goes
        await pg.evaluate(f"(()=>{{{Q}.state().save.flags.metWren=1}})()")
        await pg.evaluate(f"{Q}.go('commons',20,10)"); await pg.wait_for_timeout(2500); await E.drain(pg,40); await pg.wait_for_timeout(900)
        m=await pg.evaluate(f"{Q}.marks()")
        print('commons marks:', m)
        print('ledger door is a goal:', any(x['goal'] and x['kind']=='place' for x in m))
        await pg.screenshot(path=OUT+'/radar_commons.png')
        # a voice with a fresh chapter beat gets a speech mark
        await pg.evaluate(f"(()=>{{const F={Q}.state().save.flags; F.ending='keep'; F.reclaimed=1; F.cv1=1; ['ledger','wagon','exit0','keep','term','lift'].forEach(k=>{Q}.state().save.lit[k]=1)}})()")
        await pg.evaluate(f"{Q}.go('plaza',15,12)"); await pg.wait_for_timeout(2500); await E.drain(pg,60); await pg.wait_for_timeout(900)
        m=await pg.evaluate(f"{Q}.marks()"); print('plaza later:', m)
        await pg.screenshot(path=OUT+'/radar_later.png')
        await pg.evaluate(f"{Q}.go('sprawl',0,0)"); await pg.wait_for_timeout(2500); await E.drain(pg,40); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT+'/radar_sprawl.png')
        # M swaps the radar for the big map and back
        await pg.evaluate(f"{Q}.go('commons',20,10)"); await pg.wait_for_timeout(2500); await E.drain(pg,40); await pg.wait_for_timeout(600)
        await pg.keyboard.press('m'); await pg.wait_for_timeout(500); m1=await pg.evaluate(f"{Q}.state().mode")
        await pg.screenshot(path=OUT+'/bigmap.png')
        await pg.keyboard.press('m'); await pg.wait_for_timeout(300); m2=await pg.evaluate(f"{Q}.state().mode")
        print('M toggles big map:', m1=='bigmap' and m2=='map', m1, m2)
        print('errors', errs); await b.close()
asyncio.run(main())
