import os, asyncio, sys
sys.path.insert(0, os.path.dirname(__file__))
import ending as E
from playwright.async_api import async_playwright
Q=E.Q
CASES=[('vee_cron',{'metWren':1,'cv1':1,'ending':'cut','chap':4}),('vee_glass',{'metWren':1,'cv1':1,'ending':'cut','ves1':1,'ev_knightcall':1,'vee_cron':1,'chap':6}),
       ('vee_log',{'metWren':1,'cv1':1,'ending':'cut','ves1':1,'ev_knightcall':1,'watchdog':1,'upIn':1,'corvinDown':1,'merged':1,'vee_cron':1,'vee_glass':1,'chap':10,'kesBroke':1}),
       ('vee_crontab',{'metWren':1,'cv1':1,'ending':'cut','ves1':1,'ev_knightcall':1,'watchdog':1,'upIn':1,'corvinDown':1,'merged':1,'eolboss':1,'lastweek':1,'lwIntro':1,'day':1,'vee_cron':1,'vee_glass':1,'vee_log':1,'chap':12,'kesBroke':1,'voidSeat':1})]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs=[]
        for flag,fl in CASES:
            pg=await E.page(b, fl, errs)
            await pg.evaluate(f"{Q}.go('plaza',15,9)"); await pg.wait_for_timeout(2500); L=[]
            ok=await E.until(pg, f"!!{Q}.state().save.flags['{flag}'] && !{Q}.state().sceneOn", L)
            print(flag, ok, len(L), (L[1][:60] if len(L)>1 else L), flush=True); await pg.close()
        print('errors', errs); await b.close()
asyncio.run(main())
