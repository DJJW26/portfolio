"""Mobile regressions for the static Pages build. Requires Playwright and Chromium."""
from argparse import ArgumentParser
from shutil import which
from playwright.sync_api import sync_playwright, expect

cli = ArgumentParser(description=__doc__)
cli.add_argument('--url', default='http://127.0.0.1:3000/portfolio/')
url = cli.parse_args().url

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    p = browser.new_page(viewport=dict(width=320, height=568), has_touch=True,
                         is_mobile=True, reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(url)
    p.evaluate('document.fonts.ready')
    p.locator('.hero .scroll-cue').tap()
    project = p.locator('#projects .project-title a').first
    expect(project).to_be_in_viewport(ratio=1)
    assert project.evaluate('a=>{let r=a.getBoundingClientRect();return a.contains(document.elementFromPoint(r.x+5,r.bottom-2))}')
    project.tap()
    p.locator('.case-actions [href="#demo"]').tap()
    expect(p.locator('#demo-title')).to_be_in_viewport(ratio=1)
    retry = p.locator('[data-retry]')
    expect(retry).to_be_in_viewport(ratio=1)
    assert retry.evaluate('el=>{let r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-2))}')
    retry.tap()
    expect(p.locator('#demo output')).to_contain_text('recovered')
    print('Small phone project and demo passed')

    p.goto(url+'?theme=000000-000000-82f6ec-ae8aff-0-100-1')
    p.locator('#palette-open').wait_for()
    # Neutral text on pure black needs at least sRGB 117 to meet 4.5:1.
    for selector in ['.hero h1', '.project-copy .summary']:
        color = p.locator(selector).first.evaluate('el=>getComputedStyle(el).color')
        assert min(map(int, color[4:-1].split(','))) >= 117, color
    p.set_viewport_size(dict(width=390, height=844))
    p.goto(url)
    dock = p.locator('.mast-inner')
    expect(dock).to_have_css('opacity','0')
    p.evaluate('scrollTo(0,innerHeight*.1)')
    expect(dock).to_have_css('opacity','1')
    p.locator('.nav-contact').tap()
    expect(p.locator('.footer-name a')).to_be_in_viewport()
    for w,h in [(844,390), (390,844), (320,568), (568,320)]:
        p.wait_for_function('document.documentElement.scrollHeight - scrollY - innerHeight <= 1')
        p.set_viewport_size(dict(width=w, height=h))
        p.wait_for_function('document.documentElement.scrollHeight - scrollY - innerHeight <= 1')
        expect(p.locator('.nav-contact')).to_have_attribute('aria-current', 'location')
    print('Auto contrast and footer rotation passed')

    p.tap('#commands-open')
    for key in ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowDown','ArrowDown']:
        p.keyboard.press(key)
        # Nearest-edge scrolling can round by a fraction of a CSS pixel.
        expect(p.locator('#command-list [aria-selected=true]')).to_be_in_viewport(ratio=.98)
    p.fill('#commands input','studio')
    p.keyboard.press('Enter')
    p.keyboard.press('Tab')
    expect(p.locator('#palette :focus')).to_have_count(1)
    p.keyboard.press('Escape')
    expect(p.locator('#palette-open')).to_be_focused()
    print('Landscape commands and keyboard focus passed')

    p.set_viewport_size(dict(width=390, height=844))
    p.locator('.footer-name a').tap()
    p.wait_for_function('scrollY<2')
    expect(dock).to_have_css('opacity','0')
    p.tap('.play-cue')
    p.locator('canvas[data-ready]').wait_for()
    p.tap('#pause')
    p.tap('#hole')
    p.touchscreen.tap(250,450)
    p.wait_for_timeout(600)
    p.tap('#pause')
    expect(p.locator('#explode')).to_be_disabled()
    image = "document.querySelector('canvas').toDataURL()"
    frozen = p.evaluate(image)
    p.tap('#adjust')
    p.locator('#light').press('ArrowLeft')
    assert frozen != p.evaluate(image), 'Light did not change'
    p.locator('#light').press('ArrowRight')
    assert frozen == p.evaluate(image), 'Paused shape reset after relighting'
    p.keyboard.press('Escape')
    for h in [760,844]:
        p.set_viewport_size(dict(width=390,height=h))
        p.wait_for_function('document.querySelector("canvas").height === innerHeight')
    assert frozen == p.evaluate(image), 'Paused shape reset on resize'
    p.tap('#pause')
    expect(p.locator('#explode')).to_be_enabled()
    print('Playground freeze, relighting, resize and resume passed')
    browser.close()
    assert not errors, errors
