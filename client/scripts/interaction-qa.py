"""Exercise particle gestures against a static preview with a controlled frame clock."""
from argparse import ArgumentParser
from shutil import which
from playwright.sync_api import sync_playwright

cli = ArgumentParser(description=__doc__)
cli.add_argument('--url', default='http://127.0.0.1:3000/portfolio/')
args = cli.parse_args()


def exercise(browser, mobile):
    errors = []
    w, h = (390, 844) if mobile else (1200, 760)
    p = browser.new_page(viewport=dict(width=w, height=h), is_mobile=mobile, has_touch=mobile)
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""window.tick=100;
        performance.now=()=>tick;
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>raf(()=>fn(tick));""")
    p.goto(args.url)
    hit = p.get_by_role('button', name='Scatter particles')
    hit.wait_for()

    def frame(ms):
        return p.evaluate("""async ms=>{
          tick+=ms;
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          const canvas=document.querySelector('canvas[data-field]');
          const gl=canvas.getContext('webgl2'), prog=gl.getParameter(gl.CURRENT_PROGRAM);
          const read=name=>gl.getUniform(prog,gl.getUniformLocation(prog,name));
          const rect=canvas.getBoundingClientRect();
          return {blast:read('blast'),tear:read('tear'),dx:read('pull')[0],gx:read('grab')[0],
                  x:rect.left+rect.width/2,width:rect.width};
        }""", ms)

    def reset(state):
        assert state['blast'] < 0 and state['tear'] == state['dx'] == 0, state
        assert abs(state['width'] - initial['width']) < 1, state

    initial = frame(100)
    box = hit.bounding_box()
    x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
    size = initial['width']/1.42
    (p.touchscreen.tap if mobile else p.mouse.click)(x + size*.1, y)
    burst = frame(510)
    assert .49 < burst['blast'] < .53 and .08 < burst['gx'] < .12, burst
    assert burst['width'] > initial['width']*1.5, burst
    # Strike the outer cloud, then hit again on the exact same frame.
    # Compare every cached thread and grain to detect a one-frame reset.
    tap = p.touchscreen.tap if mobile else p.mouse.click
    def snapshot():
        return p.evaluate("""()=>{
          const gl=document.querySelector('canvas[data-field]').getContext('webgl2')
          if (!gl.getVertexAttrib(3,gl.VERTEX_ATTRIB_ARRAY_ENABLED)) throw Error('Missing repeat hit')
          const state=gl.getVertexAttrib(3,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)
          const old=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
          gl.bindBuffer(gl.ARRAY_BUFFER,state)
          const data=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4)
          gl.getBufferSubData(gl.ARRAY_BUFFER,0,data)
          gl.bindBuffer(gl.ARRAY_BUFFER,old)
          let spread=0,delta=0
          for (let i=0;i<data.length;i+=4) {
            spread+=data[i+2]
            if(window.lastFlight) delta+=Math.hypot(data[i]-lastFlight[i],data[i+1]-lastFlight[i+1])
          }
          window.lastFlight=data
          return [spread*4/data.length,delta*4/data.length,gl.getError()]
        }""")
    # The full-bleed phone artwork extends just beyond the viewport.
    # Keep the strike on the visible edge of the scattered cloud.
    edge_x=max(4, x-size*.49)
    assert (edge_x-x)/size < -.46
    tap(edge_x, y)
    again = frame(0)
    assert abs(again['width']-burst['width']) < 1 and again['gx'] < -.46, again
    spread, _, error = snapshot()
    assert spread > .8 and error == 0, (spread,error)
    tap(x,y)
    frame(0)
    _, jump, error = snapshot()
    assert jump < .00001 and error == 0, (jump,error)
    returning = frame(1900)
    tap(x+30,y)
    assert abs(frame(0)['width']-returning['width']) < 1
    spread, distance, error = snapshot()
    assert 0 < spread < .8 and distance > .05 and error == 0, (spread,distance,error)
    for _ in range(5):
        frame(110)
        tap(x,y)
    frame(0)
    spread, distance, error = snapshot()
    assert spread > .8 and distance > .05 and error == 0, (spread,distance,error)
    reset(frame(2600))
    print(f'{w}px repeat hits and recovery passed, mean position jump {jump:.8f}', flush=True)

    if mobile:
        session = p.context.new_cdp_session(p)
        for i in range(6):
            session.send('Input.dispatchTouchEvent', {
                'type': 'touchMove' if i else 'touchStart',
                'touchPoints': [dict(x=x, y=y-i*27)]})
        session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        p.wait_for_function('scrollY > 40')
        swipe = frame(125)
        assert swipe['blast'] < 0 and swipe['dx'] == 0, swipe
        print('Touch tap, recovery and native swipe passed', flush=True)
    else:
        # Interrupt flight at a fixed timestamp. Swapping gestures must
        # preserve the world position of every cached grain and thread.
        tap(x, y)
        frame(510)
        tap(x, y)
        before = frame(0)
        snapshot()
        p.mouse.down()
        p.mouse.move(x-14, y)
        grabbed = frame(0)
        spread, jump, error = snapshot()
        assert spread > .8 and jump < .00001 and error == 0, (spread, jump, error)
        assert abs(grabbed['width']-before['width']) < 1
        p.mouse.move(x-size*.37, y)
        assert frame(150)['dx'] < -.29
        p.mouse.up()
        coasting = frame(140)
        p.mouse.move(x, y)
        p.mouse.down()
        p.mouse.move(x+20, y)
        caught = frame(0)
        assert abs(caught['x']-coasting['x']) < 1
        assert abs(caught['width']-coasting['width']) < 1
        spread, travel, error = snapshot()
        assert spread > .45 and travel > .055 and not error, (spread, travel, error)
        p.mouse.move(x+size*.19, y)
        frame(90)
        p.mouse.up()
        coasting = frame(110)
        tap(x, y)
        interrupted = frame(0)
        assert abs(interrupted['x']-coasting['x']) < 1
        assert abs(interrupted['width']-coasting['width']) < 1
        spread, travel, error = snapshot()
        assert spread > .25 and travel > .01 and not error, (spread, travel, error)
        tap(x, y)
        frame(0)
        _, jump, error = snapshot()
        assert jump < .00001 and not error, (jump, error)
        reset(frame(2600))
        print('Burst, grab, release, re-grab and interrupted return passed', flush=True)
        p.mouse.move(x, y)
        p.mouse.down()
        p.mouse.move(x-size*.23, y)
        tug = frame(150)
        assert -.24 < tug['dx'] < -.18 and 0 < tug['tear'] < .1, tug
        p.mouse.move(x-size*.98, y+65)
        torn = frame(150)
        assert torn['tear'] == 1 and torn['x'] < x-size*.86, torn
        p.mouse.move(x-size*.42, y)
        assert frame(150)['tear'] == 1
        p.mouse.up()
        return_trip = frame(520)
        assert 0 < return_trip['tear'] < 1 and -.45 < return_trip['dx'] < 0, return_trip
        reset(frame(850))
        p.mouse.move(x, y)
        p.mouse.down()
        p.mouse.move(x-150, y+40)
        p.mouse.up()
        assert frame(40)['dx'] < 0
        reset(frame(1300))
        hit.focus()
        p.keyboard.press('Enter')
        keyboard = frame(100)
        assert keyboard['blast'] > 0 and keyboard['gx'] == 0, keyboard
        print('Click, stretch, tear, reversal, release, flick and keyboard passed', flush=True)
    # Each destination must have a usable target after a direct section jump.
    for slot in p.locator('[data-pose]').all()[1:]:
        slot.evaluate('''el=>{
          const r=el.getBoundingClientRect();
          scrollTo({top:r.top+scrollY+r.height/2-innerHeight*.52,behavior:'instant'});
        }''')
        frame(2600)
        box = hit.bounding_box()
        assert box and not hit.is_hidden(), box
        cx, cy = box['x'] + box['width']/2, box['y'] + box['height']/2
        (p.touchscreen.tap if mobile else p.mouse.click)(cx, cy)
        state = frame(200)
        assert .18 < state['blast'] < .22, (slot.get_attribute('data-pose'), state)
    print(f'All eight particle forms respond at {w}px', flush=True)
    p.emulate_media(reduced_motion='reduce')
    hit.wait_for(state='hidden')
    assert not errors, errors
    p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    exercise(browser, False)
    exercise(browser, True)
    browser.close()
