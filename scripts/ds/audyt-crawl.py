import asyncio, http.server, threading, functools, json, collections, sys
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8780),functools.partial(Q,directory='/tmp/pv')); threading.Thread(target=srv.serve_forever,daemon=True).start()

COLLECT = r"""(scr)=>{
 const out=[];
 for(const el of document.body.querySelectorAll('*')){ if(el.closest('.styleSwitch,.clientSw,script,style')) continue;
   const r=el.getBoundingClientRect(); if(r.width===0&&r.height===0) continue;
   const cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none') continue;
   const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
   out.push({tag:el.tagName.toLowerCase(), cls:(typeof el.className==='string'?el.className:el.getAttribute('class')||''), own,
     color:cs.color, bg:cs.backgroundColor, bc:[cs.borderTopColor,cs.borderTopWidth,cs.borderTopStyle].join(' '), bbc:[cs.borderBottomColor,cs.borderBottomWidth,cs.borderBottomStyle].join(' '),
     fs:cs.fontSize, fw:cs.fontWeight, lh:cs.lineHeight, ls:cs.letterSpacing, ff:cs.fontFamily, fvn:cs.fontVariantNumeric,
     rad:cs.borderTopLeftRadius, sh:cs.boxShadow, pad:[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft].join(' '), gap:cs.gap, rgap:cs.rowGap,
     fill:cs.fill, stroke:cs.stroke, h:Math.round(r.height), op:cs.opacity, tr:cs.transitionDuration+' '+cs.transitionTimingFunction, scr});
 }
 return out;}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':1440,'height':900})
        pg.on('pageerror', lambda e: print('ERR',e))
        await pg.add_init_script("localStorage.setItem('ms-client','dj'); localStorage.setItem('ms-style','13');")
        await pg.goto('http://127.0.0.1:8780/'); await pg.wait_for_timeout(900)
        J=pg.evaluate
        data=[]
        async def grab(name, shot=True):
            await pg.wait_for_timeout(500)
            data.extend(await J(COLLECT, name))
            if shot: await pg.screenshot(path=f'docs/design-system/ref/ref-{name}.png', full_page=True)
            print('ok',name)
        async def portfel():
            await J("""()=>[...document.querySelectorAll('.appHeader button,.appHeader a')].find(x=>x.textContent.trim()==='Portfel').click()"""); await pg.wait_for_timeout(500)
        await portfel()
        views=await J("()=>[...document.querySelectorAll('.summary__pills .pills button, .pills button')].map(x=>x.textContent.trim())")
        print(views)
        await grab('portfel')
        for v in ['Aktywa','Rachunki']:
            ok=await J("(v)=>{const b=[...document.querySelectorAll('.pills button')].find(x=>x.textContent.trim()===v); if(b){b.click();return true} return false}", v)
            if ok: await grab('portfel-'+v.lower())
        await portfel()
        await J("()=>[...document.querySelectorAll('.legendRow')].find(x=>/korporacyjne/i.test(x.textContent)).click()")
        await grab('obligacje')
        print(await J("()=>{const b=[...document.querySelectorAll('button')].find(x=>/Pełna tabela/.test(x.textContent)); if(!b) return 'none'; b.click(); return 'clicked'}"))
        await pg.wait_for_timeout(600)
        print(await J("()=>document.querySelectorAll('.ft').length"))
        await grab('obligacje-pelna', False); await pg.screenshot(path='docs/design-system/ref/ref-obligacje-pelna.png')
        json.dump(data, open('docs/design-system/audyt-raw.json','w'))
        await b.close()
asyncio.run(main())
