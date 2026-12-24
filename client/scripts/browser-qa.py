"""Browser smoke tests for the /portfolio/ static preview. Use --legacy on the old Mercury build."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from time import monotonic
import re
from playwright.sync_api import sync_playwright

cli = ArgumentParser(description=__doc__)
cli.add_argument('--url', default='http://127.0.0.1:3000/portfolio/')
cli.add_argument('--legacy', action='store_true')
cli.add_argument('--shots', type=Path)
cli.add_argument('--key-step', action='store_true', help='Also require a single arrow key to alter Porcelain text RGB')
args = cli.parse_args()
home = args.url
stage = '[data-mercury]' if args.legacy else '[data-stage]'
field = 'canvas[data-mercury-canvas]' if args.legacy else 'canvas[data-field]'
pose = '.work-section .project-art' if args.legacy else '[data-pose]'
timing = monotonic()
errors, warnings = [], []
if args.shots:
    args.shots.mkdir(parents=True, exist_ok=True)

def log(*message):
    print(f'{monotonic()-timing:5.1f}s', *message, flush=True)

def check(ok, message):
    if not ok:
        errors.append(message)
        log('FAIL', message)

# Inspect one requested draw before the browser discards its frame buffer.
probe = """() => {
  window.qaFrame = null;
  for (const gl of [WebGL2RenderingContext, WebGLRenderingContext]) {
    for (const name of ['drawArrays','drawElements']) {
      const original = gl.prototype[name];
      gl.prototype[name] = function(...args) {
        const result = original.apply(this,args);
        if (window.qaFrame !== 'next' || !this.canvas.matches('FIELD')) return result;
        window.qaFrame = 'reading';
        // The shader uses several passes. Read after the last pass of this draw callback.
        queueMicrotask(()=>{
        const w=this.drawingBufferWidth,h=this.drawingBufferHeight, data=new Uint8Array(w*h*4);
        this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,data);
        const rect=this.canvas.getBoundingClientRect(), bands=[0,0,0];
        let xmin=w, ymin=h, xmax=0, ymax=0, count=0, sx=0, sy=0;
        for (let y=0;y<h;y+=2) for(let x=0;x<w;x+=2) {
          if(data[(y*w+x)*4+3]<32) continue;
          count++; sx+=x; sy+=y;
          const u=(rect.left+x/w*rect.width)/innerWidth;
          if(u>=0 && u<=1) bands[u<.25?0:u>.75?2:1]++;
          xmin=Math.min(xmin,x); xmax=Math.max(xmax,x);
          ymin=Math.min(ymin,y); ymax=Math.max(ymax,y);
        }
        const program=this.getParameter(this.CURRENT_PROGRAM);
        const uniform=this.getUniformLocation(program,'phase');
        const phase=uniform ? this.getUniform(program,uniform) : null;
        window.qaFrame = {phase,count,bands,centroid:[sx/count/w,1-sy/count/h],box:[xmin/w,1-ymax/h,xmax/w,1-ymin/h]};
        });
        return result;
      }
    }
  }
}""".replace('FIELD',field)

def new_page(width, height, mode='auto'):
    tag=f'{width}/{mode}'
    mobile = width < 500
    p = browser.new_page(viewport=dict(width=width, height=height), is_mobile=mobile, has_touch=mobile,
                         reduced_motion='reduce' if mode=='reduce' else 'no-preference')
    # Software WebGL can keep Chromium busy during initial shader compilation.
    p.set_default_timeout(30000)
    p.on('pageerror', lambda err: errors.append(f'{tag} JS: {err}'))
    p.on('console', lambda msg: errors.append(f'{tag} console: {msg.text}') if msg.type=='error' else
         warnings.append(f'{tag} warning: {msg.text}') if msg.type=='warning' else None)
    p.on('response', lambda r: errors.append(f'{tag} HTTP {r.status}: {r.url}') if r.status >=400 else None)
    def failed(r):
        text = f'{tag} {r.failure} {r.url}'
        if r.failure == 'net::ERR_ABORTED':
            warnings.append(text)
        else:
            errors.append(text)
    p.on('requestfailed',failed)
    if mode=='no-webgl':
        p.add_init_script("""const originalContext=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args) {
          if(type.includes('webgl')) {window.glBlocked=true; return null;}
          return originalContext.call(this,type,...args);
        }""")
    if mode=='auto':
        p.add_init_script('('+probe+')()')
    r=p.goto(home)
    check(r.ok,f'{tag} homepage missing')
    p.evaluate('document.fonts.ready')
    check(p.locator('link[rel=canonical]').get_attribute('href')=='https://djjw26.github.io/portfolio/','incorrect canonical URL')
    return p

def overflow(p, where):
    sizes = p.evaluate('''() => {
      const clipped=[...document.querySelectorAll("nav a,.brand,h1,h2,h3,main p, main a,footer a")]
        .filter(el=>{const r=el.getBoundingClientRect();return r.width && (r.left < -2 || r.right>innerWidth+2)})
        .map(el=>el.innerText.slice(0,30));
      return [innerWidth,document.documentElement.scrollWidth,clipped];
    }''')
    check(sizes[0]>=sizes[1] and not sizes[2], f'{where} horizontal overflow {sizes}')

def poster(p, where):
    img = p.locator(stage+' img').first
    img.wait_for(state='visible')
    check(img.evaluate('im=>im.complete && im.naturalWidth>0 && im.checkVisibility({opacityProperty:true,visibilityProperty:true})'),f'{where} static image missing')
    check(not p.locator(field+':visible').count(), f'{where} canvas still visible')

def fallback(p, mode):
    p.wait_for_timeout(300)
    poster(p,mode)
    if mode=='no-webgl':
        check(p.evaluate('!!window.glBlocked'), 'WebGL fallback never attempted')
    else:
        check(not p.locator('[data-motion-toggle]:visible').count(), 'motion toggle visible in reduced motion')
    if not args.legacy:
        stills=p.locator('[data-pose] img').evaluate_all("""async images=>Promise.all(images.map(async im=>{
            im.loading='eager';
            await im.decode();
            return im.naturalWidth>1 && im.naturalHeight>1 && im.checkVisibility({opacityProperty:true,visibilityProperty:true});
        }))""")
        check(len(stills)==8 and all(stills),f'{mode}: static images missing or hidden {stills}')
    overflow(p,mode)

def toggle(p):
    p.locator(field).wait_for()
    control=p.locator('[data-motion-toggle]:visible').first
    if args.legacy:
        control.click()
    else:
        p.evaluate('scrollTo(0,document.body.scrollHeight)')
        dock(p,True)
        control.tap()
        check(control.get_attribute('aria-label')=='Motion Off. Turn motion on', 'Footer motion toggle did not update')
    poster(p,'manual off')
    p.reload()
    p.wait_for_timeout(180)
    poster(p,'persisted off')
    if args.legacy:
        control.click()
    else:
        p.evaluate('scrollTo(0,0)')
        dock(p,False)
        p.keyboard.press('Control+k')
        p.locator('#commands input').fill('Toggle motion')
        p.keyboard.press('Enter')
        check(control.get_attribute('aria-label')=='Motion Auto. Turn motion off','Motion command did not update footer')
        check(p.evaluate('scrollY===0'),'Motion command jumped away from the landing')
    p.locator(field).wait_for()
    p.emulate_media(reduced_motion='reduce')
    p.locator(field).wait_for(state='hidden')
    poster(p,'system off')
    p.emulate_media(reduced_motion='no-preference')
    p.locator(field).wait_for()

# An opacity-zero dock is still "visible" to Playwright. Check both its
# painted state and its ability to intercept a click at the link centre.
def dock(p, shown):
    p.wait_for_function("""shown => {
      const a=document.querySelector('.mast-inner .nav-contact');
      const r=a.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
      const hit=a.contains(document.elementFromPoint(x,y));
      const painted=x>0 && x<innerWidth && y>0 && y<innerHeight &&
        a.checkVisibility({opacityProperty:true,visibilityProperty:true});
      return shown ? painted && hit : !painted && !hit;
    }""",arg=shown,timeout=4500)

def dock_access(p):
    dock(p,False)
    p.keyboard.press('Control+k')
    p.locator('#commands input:focus').wait_for(timeout=4000)
    p.keyboard.press('Escape')
    dock(p,False)
    w,h=p.viewport_size['width'],p.viewport_size['height']
    p.mouse.move(w/2,h/2)
    p.mouse.move(w/2,2)
    dock(p,True)
    p.locator('.nav-contact').hover(timeout=4000)
    p.mouse.move(w/2,h/2)
    dock(p,False)
    for _ in range(3):
        p.keyboard.press('Tab')
        if p.locator('.mast-inner :focus').count():
            break
    check(bool(p.locator('.mast-inner :focus').count()),'Tab did not reach the navigation')
    dock(p,True)
    check(p.evaluate('scrollY===0'),'Opening navigation scrolled the hero away')
    log('Command shortcut, top-edge reveal and keyboard access passed')

def layout(p):
    if not args.legacy:
        check(not p.locator('.hero-label, .hero-intro, .hero .primary-action, .hero [data-motion-toggle]').count(),
              'Unexpected role label, paragraph or primary action in the hero')
    for w,h in [(320,568),(360,740),(390,844),(480,800),(768,1024),(780,800),(781,800),(820,1180),(1024,768),(1366,768),(1440,900),(1920,1080)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        overflow(p,'homepage')
        if not args.legacy:
            dock(p,False)
            for selector,href in [('.play-cue','/portfolio/playground/'),('.scroll-cue','#projects')]:
                cue=p.locator(selector)
                box=cue.bounding_box()
                check(bool(box and box['height']>=44 and box['y']>=0 and box['y']+box['height']<=h+1
                           and cue.get_attribute('href')==href
                           and cue.evaluate("""a=>{
                              const r=a.getBoundingClientRect();
                              return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
                           }""")),f'{w} {selector} should be reachable without scrolling')
    log('12 responsive widths checked')
    if not args.legacy:
        dock_access(p)

def art(p):
    p.locator(field).wait_for()
    if not args.legacy:
        # Re-measure after the interactive pointer target has been created.
        # It must never be counted as a seventh slot by the layout observer.
        width,height=p.viewport_size['width'],p.viewport_size['height']
        p.set_viewport_size(dict(width=width-1,height=height))
        p.evaluate('new Promise(requestAnimationFrame)')
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('new Promise(requestAnimationFrame)')
    w=p.viewport_size['width']
    targets = p.locator(pose).evaluate_all("""els=>els.map((el,i)=>{
      const r=el.getBoundingClientRect();
      return {label:el.dataset.pose||'pose'+i,y:Math.round(r.top+scrollY+r.height/2-innerHeight/2),
              x:r.x+r.width/2, center:r.top+scrollY+r.height/2, width:r.width,height:r.height}
    })""")
    end = p.evaluate('document.documentElement.scrollHeight-innerHeight')
    if not args.legacy:
        check(len(targets)==8, f'{w} expected hero, 4 projects, 2 roles and about: {targets}')
        for t in targets:
            h=p.viewport_size['height']
            anchor = min(h*.52,max(h*.44,t['height']/2+12)) if w<=780 and t!=targets[-1] else h*.52
            t['y']=round(t['center']-anchor)
        targets[0]['y']=0
        end=targets[-1]['y']
        check(p.locator(field).evaluate("c=>getComputedStyle(c).pointerEvents=='none'"),'field may intercept links')
    else:
        check(len(targets)>=3,f'{w} too few poses: {targets}')
    for t in targets:
        check(t['width']>0 and t['height']>0,f'{w} empty pose {t}')
    points=sorted(set([0,end]+[max(0,min(t['y'],end)) for t in targets]))
    boxes,centers,bounds={},{},{}
    drift, offset = [], []
    for i,y in enumerate(points + points[-2::-1]):
        result=p.evaluate("""async ([y,field])=>{
          qaFrame="next";
          scrollTo({top:y,behavior:"instant"});
          const start=performance.now();
          while(!qaFrame?.box && performance.now()-start<3200)
            await new Promise(done=>requestAnimationFrame(done));
          if(!qaFrame?.box) throw Error("No WebGL draw at "+y);
          const r=document.querySelector(field).getBoundingClientRect();
          const pixels=(x,i)=>Math.round(i%2?r.top+x*r.height:r.left+x*r.width);
          return [scrollY,qaFrame.count,qaFrame.box.map(pixels),qaFrame.centroid.map(pixels),
                  r.x+r.width*.5,r.y+r.height*.5,document.documentElement.scrollWidth,qaFrame.phase,r.width,r.height]
        }""",[y,field])
        sy,n,box,center,cx,cy,width,phase,cw,ch=result
        check(width<=w,f'{w} @ {y} page grew to {width}px')
        check(abs(sy-y)<=2,f'{w} scroll {y} reached {sy}')
        check(n>0 and box[0]<w and box[1]<p.viewport_size['height'] and box[2]>0 and box[3]>0,f'{w} invisible field at {y}, {result}')
        if not n:
            continue
        if not args.legacy:
            t=min(targets,key=lambda t:abs(t['y']-y))
            expected=targets.index(t)
            check(phase is not None and abs(phase-expected)<.01, f'{w} @ {y} shader phase {phase}, expected {expected}')
            dx=abs(cx-t['x'])
            dy=abs(cy+sy-t['center'])
            offset.append(max(dx,dy))
            check(max(dx,dy)<2, f'{w} {t["label"]} canvas offset from pose center by {round(dx)},{round(dy)} px')
        if y in boxes:
            if not args.legacy:
                difference=max(abs(a-b) for a,b in zip(bounds[y],(cx,cy,cw,ch)))
                check(difference<2,f'{w} reverse scroll changed canvas bounds by {difference:.2f}px')
            delta=max(abs(a-b) for a,b in zip(center,centers[y]))
            drift.append(delta)
            check(delta<max(24,w*.05),f'{w} reverse scroll centroid drift {y}: {centers[y]} vs {center}')
        else:
            boxes[y]=box
            centers[y]=center
            bounds[y]=(cx,cy,cw,ch)
            if args.shots:
                p.screenshot(path=str(args.shots/f'{w}-{i}-{y}.png'))
    if not args.legacy:
        for a,b in zip(points,points[1:]):
            mid=p.evaluate("""async y=>{
              window.qaFrame='next';
              scrollTo(0,y);
              const start=performance.now();
              while(!qaFrame?.bands && performance.now()-start<4500)
                await new Promise(requestAnimationFrame);
              return {bands:qaFrame.bands, visible:[...document.querySelectorAll('[data-pose]')]
                .filter(el=>getComputedStyle(el).opacity!=='0').length};
            }""",round((a+b)/2))
            check(mid['visible']==0, f'{w} visible fallback at transition {a} to {b}')
            left,center,right=mid['bands']
            check(left+center+right>0,f'{w} invisible transition {a} to {b}')
            if w<781:
                check(min(left,right)>5 and center<.02*(left+right),
                      f'{w} edge dispersal {a} to {b}: {mid}')
        log(f'{w} all five transitions checked for empty slots and active particles')
        p.evaluate("window.scrollTo(0,document.documentElement.scrollHeight)")
        p.wait_for_function("""() => {
          const gl=document.querySelector('canvas[data-field]').getContext('webgl2')
          const program=gl.getParameter(gl.CURRENT_PROGRAM)
          return gl.getUniform(program,gl.getUniformLocation(program,'finale'))>.99
        }""")
        check(p.locator('button[data-scatter]').is_hidden(), 'Gesture target covers contact')
        check(not p.locator('.contact [data-pose]').count(), 'Unexpected contact art')
        p.get_by_text('Back to top',exact=True).click()
        p.wait_for_function("scrollY<2 && !document.querySelector('canvas[data-field]').hidden")
        dock(p,False)
    log(f'{w} max reversal centroid drift {max(drift, default=0)}px, max canvas offset {max(offset,default=0):.2f}px')
    log(f'{w} art pixels at section centers (scrollY → left,top,right,bottom)', boxes)
    check(len(set(tuple(b) for b in boxes.values()))>=3,f'{w} static art while scrolling')

def palette(p):
    p.locator('#palette-open').click()
    panel=p.locator('#palette')
    presets=panel.locator('[data-theme]')
    check(presets.count()==(6 if args.legacy else 12), f'unexpected preset count, got {presets.count()}')
    for button in presets.all():
        button.click()
        check(button.get_attribute('aria-pressed')=='true',f'{button.inner_text()} preset inactive')
        check(panel.evaluate('el=>el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().left>=0 && el.getBoundingClientRect().right<=innerWidth+1'),'palette overflow')
    if args.shots:
        p.screenshot(path=str(args.shots/f"palette-{p.viewport_size['width']}.png"))
    light='Mercury' if args.legacy else 'Light'
    p.get_by_label('Accent hex',exact=True).fill('ff2211')
    p.get_by_label(light+' hex',exact=True).fill('#cf4477')
    ink=p.get_by_label('Text hex',exact=True)
    original=ink.input_value()
    if args.key_step:
        p.get_by_label('Text hue',exact=True).press('ArrowRight')
        check(ink.input_value()!=original,'one arrow key did not alter Porcelain text RGB')
    p.get_by_label('Text hue',exact=True).press('Home')
    check(ink.input_value()!=original,'text hue slider did not alter color')
    if not args.legacy:
        brightness=panel.get_by_role('slider',name=re.compile('brightness|glow',re.I)).first
        old=brightness.input_value()
        brightness.press('ArrowLeft' if old!=brightness.get_attribute('min') else 'ArrowRight')
        check(brightness.input_value()!=old,'brightness adjustment ignored')
    def state():
        return panel.locator('input[type=text], #glow').evaluate_all('els=>els.map(el=>el.value)')
    saved=state()
    check('#cf4477' in saved and p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--metal').trim()")=='#cf4477','Light color not applied')
    if not args.legacy:
        check(float(p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--glow').trim()"))==float(brightness.input_value())/100,'glow intensity not applied')
    check(p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")=='#ff2211','accent color not applied')
    p.keyboard.press('Escape')
    check(panel.is_hidden(),'Escape did not close palette')
    p.reload()
    p.locator('#palette-open').click()
    check(saved==state(),f'reload color mismatch {saved} → {state()}')
    p.keyboard.press('Escape')
    if not args.legacy:
        p.evaluate("scrollTo(0,innerHeight*.15)")
        dock(p,True)
    p.locator('nav a[href$="/work/"]').first.click()
    p.wait_for_url(home+'work/')
    p.locator('#palette-open').click()
    check(saved==state(),f'archive color mismatch {saved} → {state()}')
    p.locator('#reset-theme').click()
    check(presets.first.get_attribute('aria-pressed')=='true','reset did not restore first preset')
    if not args.legacy:
        check(brightness.input_value()=='100','reset did not restore brightness')
    p.keyboard.press('Escape')
    p.locator('.brand').click()
    p.wait_for_url(home)

def links(p):
    w=p.viewport_size['width']
    def anchor(name,sel):
        p.locator(sel+':visible').first.click()
        p.wait_for_url(home+'#'+name)
        p.wait_for_function("""name=>{
          const r=document.querySelector('#'+name).getBoundingClientRect();
          return r.top<innerHeight && r.bottom>0;
        }""",arg=name)
        overflow(p,name)
    if not args.legacy:
        dock(p,False)
        p.evaluate("scrollTo(0,innerHeight*.15)")
        dock(p,True)
        p.evaluate("scrollTo(0,0)")
        dock(p,False)
    anchor('projects','main a[href$="#projects"]' if args.legacy else '.scroll-cue')
    project = p.locator('#projects a[href*="/work/"]:not([href$="/work/"]):visible').first
    dest = project.evaluate('a=>a.href')
    project.click()
    p.wait_for_url(dest)
    p.locator('h1').first.wait_for()
    overflow(p,'case study')
    anchor('experience','nav a[href$="#experience"]')
    anchor('about','nav a[href$="#about"]')
    anchor('contact','nav a[href$="#contact"]')
    check(p.locator('#contact a[href^="mailto:"]').is_visible(),'email link missing')
    for host in ['github.com','linkedin.com']:
        check(p.locator(f'#contact a[href*="{host}"]').is_visible(),f'{host} link missing')
    with p.expect_download() as download:
        p.locator('#contact a[download]').first.click()
    pdf=download.value.path().read_bytes()
    expected=(Path(__file__).resolve().parents[1]/'public/Divij-Jhunjhunwala-Resume.pdf').read_bytes()
    check(pdf.startswith(b'%PDF-') and pdf==expected,'download PDF differs from client/public')
    p.locator('nav a[href$="/work/"]').first.click()
    p.wait_for_url(home+'work/')
    overflow(p,'work archive')
    cases=p.locator('main a[href*="/work/"]:not([href$="/work/"])').evaluate_all('els=>[...new Set(els.map(a=>a.href))]')
    check(len(cases)==(5 if args.legacy else 6) and dest in cases, f'archive project list {cases}')
    for url in cases:
        response=p.goto(url)
        check(response.ok and p.locator('h1').is_visible(),f'missing {url}')
        overflow(p,url)
    log(f'{w} visited projects, case study, experience, about, contact, résumé ({len(pdf)} bytes), work archive + {len(cases)} cases')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    def run(label, width, height, mode, test):
        log('start',label)
        p = None
        try:
            p = new_page(width,height,mode)
            test(p)
        except Exception as exc:
            check(False,f'{label}: {str(exc)[:600]}')
        finally:
            if p:
                p.close()
    run('reduced motion',390,844,'reduce',lambda p:fallback(p,'reduce'))
    run('no WebGL',1440,900,'no-webgl',lambda p:fallback(p,'no-webgl'))
    run('layout',1440,900,'reduce',layout)
    run('motion toggles',390,844,'auto',toggle)
    for w,h in [(390,844),(1440,900)]:
        run(f'art + reverse {w}',w,h,'auto',art)
        run(f'links {w}',w,h,'auto',links)
        run(f'colors {w}',320 if w==390 else w,h,'reduce',palette)
    browser.close()
# ReadPixels warnings are generated by the QA frame probe.
warnings=[warning for warning in warnings if 'GPU stall due to ReadPixels' not in warning]
for warning in sorted(set(warnings)):
    log('WARN',warning[:300])
for error in sorted(set(errors)):
    log('ERROR',error)
log(f'{len(errors)} errors, {len(warnings)} warnings')
raise SystemExit(1 if errors else 0)
