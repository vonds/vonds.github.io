# A speech mark comes back over anyone whose dialogue has changed since Vee last spoke to them, and not before.
import os, asyncio, sys
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        pg=await E.page(b, {'metWren':1}, errs)
        await pg.evaluate(f"{Q}.go('plaza',9,11)"); await pg.wait_for_timeout(2300); await E.drain(pg,40)
        print(await pg.evaluate(f"[{Q}.state().me.x,{Q}.state().me.y,{Q}.state().area]"))
        await pg.wait_for_timeout(800); await pg.evaluate(f"{Q}.talkTo('sweeper')"); await pg.wait_for_timeout(300); await E.drain(pg,40); await pg.wait_for_timeout(1200)
        heard=await pg.evaluate(f"({Q}.state().save.heard||{{}}).sweeper")
        m1=[x for x in await pg.evaluate(f"{Q}.marks()") if x.get('id')=='sweeper']
        print('heard recorded:', heard is not None, '| no mark right after talking:', not m1)
        await pg.evaluate(f"(()=>{{{Q}.state().save.flags.ending='keep'}})()"); await pg.wait_for_timeout(1700)
        m2=[x for x in await pg.evaluate(f"{Q}.marks()") if x.get('id')=='sweeper']
        print('mark after the story moves on:', bool(m2))
        await pg.evaluate(f"{Q}.talkTo('sweeper')"); await pg.wait_for_timeout(300); await E.drain(pg,40); await pg.wait_for_timeout(1700)
        m3=[x for x in await pg.evaluate(f"{Q}.marks()") if x.get('id')=='sweeper']
        print('gone once heard:', not m3)
        # many fights later (numbers in lines change) the mark stays away
        await pg.evaluate(f"(()=>{{{Q}.state().save.wins+=40}})()"); await pg.wait_for_timeout(1700)
        m4=[x for x in await pg.evaluate(f"{Q}.marks()") if x.get('id')=='sweeper']
        print('numbers alone do not bring it back:', not m4)
        print('news works:', heard is not None and not m1 and bool(m2) and not m3 and not m4)
        print('errors', errs); await b.close()
asyncio.run(main())
