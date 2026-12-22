"""Test wallpaper PNGs, role focus, contact attraction and project motion on the Pages build."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from struct import unpack
from playwright.sync_api import sync_playwright, expect

cli = ArgumentParser(description=__doc__)
cli.add_argument('--url',default='http://127.0.0.1:3000/portfolio/')
cli.add_argument('--shots',type=Path)
args=cli.parse_args()
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,reduced_motion='reduce')
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(args.url)
    p.tap('.play-cue')
    p.wait_for_selector('canvas[data-ready]')
    for w,h in [(320,568),(390,844),(568,320),(711,420),(740,375),(844,390),(1024,768),(1440,900)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(110)
        hidden=p.evaluate("""()=>[...document.querySelectorAll('main > header button, main > header a, .formation button, #palette-open')].filter(el=>{
            const b=el.getBoundingClientRect()
            return !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
        }).map(e=>e.id || e.tagName)""")
        assert not hidden,(w,hidden)
        p.tap('#wallpaper')
        expect(p.locator('#print')).to_be_visible()
        assert p.evaluate('document.querySelector("#print").scrollWidth<=document.querySelector("#print").clientWidth+1')
        assert p.locator('#proof').bounding_box()['height']>=100
        if args.shots:
            p.screenshot(path=args.shots/f'wall-{w}.jpg')
        p.tap('#dismiss')
    print('Eight wallpaper layouts passed')
    p.set_viewport_size(dict(width=390,height=844))
    p.tap('#pause')
    p.tap('#draw')
    p.mouse.move(110,340)
    p.mouse.down()
    p.mouse.move(215,478,steps=6)
    p.mouse.move(280,320,steps=6)
    p.mouse.up()
    p.wait_for_timeout(650)
    p.tap('#pause')
    expect(p.locator('#shape')).to_have_text('Sketch')
    capture="document.querySelector('main > canvas').toDataURL()"
    frozen=p.evaluate(capture)
    p.tap('#wallpaper')
    p.locator('#zoom').press('ArrowRight')
    for i,size in enumerate([(1080,1920),(2560,1440),(1600,1600)]):
        p.locator('input[name=format]').nth(i).check()
        with p.expect_download() as dl:
            p.tap('#save-image')
        data=dl.value.path().read_bytes()
        assert data[:8]==b'\x89PNG\r\n\x1a\n' and unpack('>II',data[16:24])==size
        assert 'sketch' in dl.value.suggested_filename
        assert p.evaluate("""()=>{let c=document.querySelector('#proof'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        return a.some((x,i)=>i%4===1 && x>135)}"""), 'Missing particles'
        print(dl.value.suggested_filename,len(data))
        if args.shots:
            dl.value.save_as(args.shots/dl.value.suggested_filename)
    p.keyboard.press('Escape')
    assert frozen==p.evaluate(capture)
    p.tap('#pause')
    p.wait_for_timeout(300)
    assert frozen!=p.evaluate(capture)
    print('Drawn formation, export and resume passed')
    p.close()

    p=b.new_page(viewport=dict(width=1280,height=840))
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(args.url)
    p.wait_for_selector('canvas[data-field]')
    p.evaluate("""() => {window.uniform=name=>{
      let g=document.querySelector('canvas[data-field]').getContext('webgl2'),prog=g.getParameter(g.CURRENT_PROGRAM)
      return g.getUniform(prog,g.getUniformLocation(prog,name))
    }}""")
    for i in [1,2,3,4]:
        p.locator('[data-pose="'+str(i)+'"]').evaluate('el=>el.scrollIntoView({block:"center"})')
        p.wait_for_function('i=>Math.abs(uniform("phase")-i)<.01',arg=i)
        if i<=4:
            p.locator('.project-copy').nth(i-1).hover()
            p.wait_for_function('uniform("demo")>.85')
        if args.shots:
            p.screenshot(path=args.shots/f'pose-{i}.jpg')
    for i in [0,1]:
        el=p.locator('.experience .role').nth(i)
        p.locator(f'[data-pose="{5+i}"]').evaluate('el=>el.scrollIntoView({block:"center"})')
        p.wait_for_function('i=>Math.abs(uniform("phase")-i)<.01',arg=5+i)
        el.hover() if i==0 else el.locator('a').first.evaluate('el=>el.focus({preventScroll:true})')
        if i==1: p.mouse.move(20,420)
        p.wait_for_function('i=>uniform("roles")[i]>.85',arg=i)
        if args.shots:
            p.screenshot(path=args.shots/f'role-{i}.jpg')
    p.evaluate('scrollTo(0,document.body.scrollHeight)')
    p.locator('.contact-email').hover()
    p.wait_for_function('uniform("contact")[3]>.85')
    if args.shots:
        p.screenshot(path=args.shots/'contact.jpg')
    p.mouse.move(20,400)
    p.wait_for_function('uniform("contact")[3]<.1')
    print('All four projects, fitting scan and robot, contact gather and release passed')
    b.close()
    assert not errors,errors
