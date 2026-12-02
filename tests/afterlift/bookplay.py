# Plays the book inside the real game: every page that waits somewhere is checked against the map (the person, door or spot exists),
# then the run goes page to page (travelling to each page's district, levelling Vee if the page needs it, winning its fights,
# picking choices) until an ending's finale finishes and the end screen shows.
# Usage: python3 tests/afterlift/bookplay.py [pick]   pick = first | last | alt (which choice to take); default first.
import os, sys, asyncio, json
from playwright.async_api import async_playwright
PICK = sys.argv[1] if len(sys.argv) > 1 else 'first'
OUT = os.environ.get('OUT', '/tmp')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs = []
        c = await b.new_context(viewport={'width': 1280, 'height': 800}); pg = await c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type in ('error', 'warning') and 'favicon' not in m.text and 'Failed to load resource' not in m.text else None)
        await pg.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())
        await pg.goto('http://localhost:8771/'); await pg.wait_for_timeout(600)
        await pg.evaluate("localStorage.removeItem('vonds-quest'); localStorage.removeItem('afterlift-endings'); localStorage.removeItem('afterlift-loop')")
        await pg.goto('http://localhost:8771/?p=1'); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__aflFast = 1; window.VondsPick('afterlift')"); await pg.wait_for_timeout(3500)
        Q = 'window.__quest'

        # 1. every place the book waits exists on the map
        bad = await pg.evaluate("""(()=>{const WD=window.MeridianWorld,G=__quest.G,T=WD.bookTrig,out=[];
          Object.keys(T).forEach(k=>{const t=T[k];const a=typeof t.a==='function'?t.a(G):t.a;const A=WD.areas[a];if(!A){out.push(k+': no district '+a);return;}
            if(t.npc&&!(A.npcs||[]).some(n=>n.id===t.npc))out.push(k+': no '+t.npc+' in '+a);
            if(t.door&&!WD.doors[a+':'+t.door])out.push(k+': no door '+a+':'+t.door);
            if(t.spot&&!WD.spots[a+':'+t.spot])out.push(k+': no spot '+a+':'+t.spot);
            if(t.wagon&&!A.wagon)out.push(k+': no wagon in '+a);
            if(!window.AfterliftBook.pages[k.split('#')[0]])out.push(k+': no such page');});
          return out;})()""")
        print('map check:', 'OK' if not bad else bad)

        async def st():
            return await pg.evaluate(f"""(()=>{{const s={Q}.state(),bk=s.save.flags.bk||{{}};return {{mode:s.mode,talking:s.talking,scene:s.sceneOn,area:s.area,lvl:s.save.lvl,
              next:bk.next,seg:bk.seg,seen:Object.keys(bk.seen||{{}}).length,end:!!s.save.flags.theEnd,ov:!!document.querySelector('.afl-ov'),opts:document.querySelectorAll('.rpg-opts button').length,
              chap:!!document.querySelector('.rpg-chap.on'),fade:s.fade}}}})()""")
        turn = [0]
        async def drive(limit=4000):   # click through whatever is playing until the street is quiet again
            quiet = 0
            for i in range(limit):
                s = await st()
                if os.environ.get('DBG') and i % 50 == 0: print('    drive', i, {k: s[k] for k in ('mode','talking','scene','area','next','seg','ov','opts','chap')}, (await pg.evaluate("(document.querySelector('.rpg-msg p')||{}).textContent||''"))[:60])
                if s['end']: return s
                if s['mode'] == 'battle':
                    if s['talking']: await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(60)
                    else: await pg.evaluate(f"{Q}.winNow()"); await pg.wait_for_timeout(250)
                    quiet = 0; continue
                if s['ov']:
                    await pg.evaluate("(()=>{const o=document.querySelector('.afl-ov');o&&o.dispatchEvent(new PointerEvent('pointerup'));o&&o.click();})()"); await pg.wait_for_timeout(60); quiet = 0; continue
                if s['talking']:
                    await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(25)
                    s2 = await st()
                    if s2['opts']:
                        n = s2['opts']; turn[0] += 1
                        k = 0 if PICK == 'first' else n - 1 if PICK == 'last' else turn[0] % n
                        for _ in range(k): await pg.evaluate(f"{Q}.press('down')")
                        await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(80)
                    else:
                        await pg.evaluate(f"{Q}.advance()"); await pg.wait_for_timeout(25)
                    quiet = 0; continue
                if s['scene'] or s['chap'] or s['fade'] or s['mode'] not in ('map',):
                    await pg.wait_for_timeout(120); quiet = 0; continue
                quiet += 1
                if quiet > 6: return s
                await pg.wait_for_timeout(120)
            return await st()

        s = await drive()
        pages_played = 0; stuck = 0; last = None
        for step in range(400):
            s = await st()
            if s['end']: break
            nx = s['next']
            if not nx: print('no next page and no end'); break
            key = (nx, s['seg'])
            if key == last:
                stuck += 1
                if stuck > (12 if nx == 'c12-farewells' else 3): print('stuck at', key); break
            else: stuck = 0
            last = key
            # where it waits, and what it needs
            info = await pg.evaluate("""(()=>{const WD=window.MeridianWorld,G=__quest.G,S=WD.bookState(G),k=S.seg?S.next+'#'+S.seg:S.next,t=WD.bookTrig[k];
              if(!t)return null;const a=typeof t.a==='function'?t.a(G):t.a,A=WD.areas[a];let x=A.spawn?A.spawn[0]:2,y=A.spawn?A.spawn[1]:2;
              const n=t.npc&&(A.npcs||[]).find(q=>q.id===t.npc);return {a,lv:t.lv||1,npc:t.npc||null,x,y,nx:n&&n.x,ny:n&&n.y};})()""")
            if info:
                if s['lvl'] < info['lv']:
                    await pg.evaluate(f"(()=>{{const s={Q}.state().save;s.lvl={info['lv']};}})()")
                if s['area'] != info['a']:
                    await pg.evaluate(f"{Q}.go('{info['a']}',{info['x']},{info['y']})"); await pg.wait_for_timeout(900)
                    s = await drive()
                    if s['end'] or (await st())['next'] != nx or (await st())['seg'] != key[1]:
                        pages_played += 1; continue
            # play the waiting page as if Vee had walked up to it
            await pg.evaluate("window.MeridianWorld.bookPlay(__quest.G, __quest.G.f.bk.next, __quest.G.f.bk.seg)")
            await pg.wait_for_timeout(100)
            s = await drive(); pages_played += 1
            if step % 15 == 0: print(f'  step {step}: page {nx}#{key[1]} -> {s["next"]}, lvl {s["lvl"]}, {s["seen"]} scenes seen')
        s = await st()
        await pg.wait_for_timeout(500)
        endtxt = await pg.evaluate("(document.querySelector('.rpg-end p')||{}).textContent||''")
        seenE = await pg.evaluate("localStorage.getItem('afterlift-endings')")
        await pg.screenshot(path=OUT + '/bookplay_end_' + PICK + '.png')
        print('pages played:', pages_played, '| scenes seen:', s['seen'], '| end screen:', s['end'], '|', endtxt[:90], '| endings kept:', seenE)
        e2 = [e for e in errs if 'net::' not in e and 'willReadFrequently' not in e][:8]
        print('errors:', e2 if e2 else 'none')
        ok = s['end'] and not bad and not e2
        print(('PASS' if ok else 'FAIL') + ' bookplay ' + PICK)
        await b.close()
asyncio.run(main())
