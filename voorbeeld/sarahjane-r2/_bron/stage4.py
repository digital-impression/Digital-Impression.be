"""Fase 4: open de site met Playwright op 1440 en 375, screenshots, en test links, gsm-menu, formulier en tabvolgorde.
Lijst elke fout. Lost niets op."""
import asyncio, json, sys
from playwright.async_api import async_playwright

URL = sys.argv[1]
OUT = sys.argv[2]
fails = []

def fail(m):
    fails.append(m)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for w, h in ((1440, 900), (375, 812)):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=(w < 768), is_mobile=(w < 768))
            pg = await ctx.new_page()
            errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            bad = []
            pg.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 and '/voorbeeld/' in r.url else None)
            await pg.goto(URL, wait_until='networkidle')
            await pg.wait_for_timeout(800)
            await pg.evaluate('''async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}scrollTo(0,0);await new Promise(r=>setTimeout(r,800))}''')
            await pg.add_style_tag(content='#di [data-in]{opacity:1!important;transform:none!important}.di-tip{display:none!important}')
            await pg.screenshot(path=f'{OUT}/full-{w}.png', full_page=True)
            await pg.screenshot(path=f'{OUT}/first-{w}.png')
            tag = f'[{w}]'
            if errs: fail(f'{tag} console-fouten: {errs[:3]}')
            if bad: fail(f'{tag} kapotte bestanden: {bad[:5]}')
            # horizontale scroll
            sw = await pg.evaluate('document.documentElement.scrollWidth')
            if sw > w: fail(f'{tag} horizontale scroll: breedte {sw}')
            # afbeeldingen
            broken = await pg.evaluate('''async()=>{for(const i of document.images){i.loading='eager'};await new Promise(r=>setTimeout(r,1500));return [...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)}''')
            if broken: fail(f'{tag} kapotte afbeeldingen: {broken}')
            # contrast van tekst (eenvoudige check op effen achtergrond)
            low = await pg.evaluate('''()=>{
              const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);const [r,g,b]=m.slice(0,3).map(v=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
              const bg=e=>{while(e){const c=getComputedStyle(e).backgroundColor;if(c&&!c.startsWith('rgba(0, 0, 0, 0)')&&c!=='transparent')return c;e=e.parentElement}return 'rgb(255,255,255)'};
              const out=[];document.querySelectorAll('p,span,a,li,dt,dd,h1,h2,h3,label,button,blockquote').forEach(e=>{
                if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
                if(e.closest('#di,.di-tip'))return;
                const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return;
                const r=e.getBoundingClientRect();if(!r.width)return;
                const a=L(s.color),c=L(bg(e));const k=(Math.max(a,c)+.05)/(Math.min(a,c)+.05);
                const big=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&+s.fontWeight>=700);
                if(k<(big?3:4.5))out.push(e.tagName+' "'+e.textContent.trim().slice(0,40)+'" '+k.toFixed(2))});return out.slice(0,10)}''')
            if low: fail(f'{tag} contrast te laag: {low}')
            # links
            links = await pg.evaluate('''()=>[...document.querySelectorAll('a[href]')].filter(a=>!a.closest('#di,.di-tip')).map(a=>a.getAttribute('href'))''')
            for href in sorted(set(links)):
                if href.startswith('#'):
                    ok = await pg.evaluate(f'''!!document.getElementById({json.dumps(href[1:])})''')
                    if not ok: fail(f'{tag} link {href} wijst naar niets')
                elif not href.startswith(('http', 'mailto:', 'tel:')):
                    fail(f'{tag} vreemde link {href}')
            # tap-doelen
            small = await pg.evaluate('''()=>[...document.querySelectorAll('a,button,input,select,textarea')].filter(e=>!e.closest('#di,.di-tip,p,li,dd')).map(e=>[e,e.getBoundingClientRect()]).filter(([e,r])=>r.width&&r.height&&r.height<44&&getComputedStyle(e).display!=='inline').map(([e,r])=>(e.textContent||e.getAttribute('aria-label')||e.name||'').trim().slice(0,30)+' '+Math.round(r.height))''')
            if small and w < 768: fail(f'{tag} tap-doelen kleiner dan 44px: {small[:8]}')
            # gsm-menu
            if w < 1024:
                mb = pg.locator('button[aria-controls="menu"]')
                if await mb.count() == 0:
                    fail(f'{tag} geen menuknop')
                else:
                    await pg.evaluate('scrollTo(0,0)')
                    await mb.click(); await pg.wait_for_timeout(400)
                    if await mb.get_attribute('aria-expanded') != 'true': fail(f'{tag} menuknop zegt niet dat hij open is')
                    if not await pg.locator('#menu').is_visible(): fail(f'{tag} menu niet zichtbaar na klik')
                    await pg.screenshot(path=f'{OUT}/menu-{w}.png')
                    focused = await pg.evaluate('document.activeElement && document.activeElement.textContent')
                    if 'Behandelingen' not in (focused or ''): fail(f'{tag} focus gaat niet naar het menu bij openen')
                    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
                    if await pg.locator('#menu').count() and await pg.locator('#menu').is_visible(): fail(f'{tag} Escape sluit het menu niet')
                    await mb.click(); await pg.wait_for_timeout(300)
                    await pg.locator('#menu a[href="#prijzen"]').click(); await pg.wait_for_timeout(600)
                    if await pg.locator('#menu').count(): fail(f'{tag} menu blijft open na klik op een link')
                    y = await pg.evaluate('document.getElementById("prijzen").getBoundingClientRect().top')
                    if y < 0 or y > 200: fail(f'{tag} na menulink staat Prijzen niet bovenaan (top {round(y)})')
                    hdr = await pg.evaluate('document.querySelector("header").getBoundingClientRect().bottom')
                    if y < hdr - 2: fail(f'{tag} kop Prijzen zit onder de vaste header (top {round(y)}, header {round(hdr)})')
            # formulier
            await pg.evaluate('document.getElementById("afspraak").scrollIntoView()')
            popups = []
            ctx.on('page', lambda np: popups.append(np.url))
            submit = pg.locator('#afspraak button[type=submit]')
            await submit.click(); await pg.wait_for_timeout(300)
            if popups: fail(f'{tag} leeg formulier opent toch WhatsApp')
            n_err = await pg.locator('#afspraak [aria-invalid=true]').count()
            if n_err < 2: fail(f'{tag} leeg formulier toont {n_err} foutmeldingen in plaats van 2')
            foc = await pg.evaluate('document.activeElement.name')
            if foc != 'naam': fail(f'{tag} focus gaat bij een fout niet naar het eerste foute veld ({foc})')
            await pg.fill('#f-naam', '   ')
            await submit.click(); await pg.wait_for_timeout(300)
            if popups: fail(f'{tag} naam met enkel spaties wordt aanvaard')
            await pg.fill('#f-naam', 'Test Klant')
            await pg.select_option('#f-beh', 'HydraFacial')
            await submit.click(); await pg.wait_for_timeout(1200)
            if not popups: fail(f'{tag} geldig formulier opent geen WhatsApp (status: '+(await pg.locator('#afspraak [role=status]').inner_text())+')')
            elif 'wa.me/32479417019' not in popups[0] and 'whatsapp' not in popups[0]: fail(f'{tag} WhatsApp-link klopt niet: {popups[0][:80]}')
            st = await pg.locator('#afspraak [role=status]').inner_text()
            if 'klaar' not in st: fail(f'{tag} geen bevestiging na geldig formulier')
            await pg.screenshot(path=f'{OUT}/form-{w}.png')
            # tabvolgorde
            if w >= 1024:
                await pg.evaluate('scrollTo(0,0)'); await pg.evaluate('document.activeElement && document.activeElement.blur()')
                await pg.goto(URL, wait_until='networkidle')
                order = []
                for _ in range(14):
                    await pg.keyboard.press('Tab')
                    order.append(await pg.evaluate('''(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();const s=getComputedStyle(e);return [(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,28), s.outlineStyle!=='none'||s.boxShadow!=='none', Math.round(r.top+scrollY)]})()'''))
                print('tabvolgorde', order)
                if not all(o[1] for o in order): fail(f'{tag} focus niet zichtbaar op: {[o[0] for o in order if not o[1]]}')
                ys = [o[2] for o in order]
                if any(ys[i+1] < ys[i] - 40 for i in range(len(ys)-1)): fail(f'{tag} tabvolgorde springt terug omhoog: {ys}')
            await ctx.close()
        await b.close()
    print(json.dumps(fails, ensure_ascii=False, indent=1))

asyncio.run(main())
