"""Run against a locally served static build with Playwright and Chromium."""
from argparse import ArgumentParser
from base64 import urlsafe_b64decode
from shutil import which
from playwright.sync_api import sync_playwright

cli = ArgumentParser(description=__doc__)
cli.add_argument('--url', default='http://127.0.0.1:3000/portfolio/')
url = cli.parse_args().url.rstrip('/') + '/playground/'


def exercise(browser, width, height, touch):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=touch, has_touch=touch, reduced_motion='reduce')
    page.add_init_script('navigator.clipboard.writeText = async s => window.link = s')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    canvas = page.locator('canvas[data-ready]')
    canvas.wait_for()
    click = page.tap if touch else page.click
    place = page.touchscreen.tap if touch else page.mouse.click

    def holes():
        page.evaluate('window.link = null')
        click('#copy-link')
        page.wait_for_function('!!window.link')
        data = page.evaluate('window.link').split('#field=')[1].split('.')[8]
        buf = urlsafe_b64decode(data + '==')
        return [((x-128)*buf[0]/2048, (y-128)*buf[0]/2048)
                for x, y in zip(buf[1::2], buf[2::2])]

    def frame():
        return canvas.evaluate('c => c.toDataURL()')

    click('#hole')
    assert page.locator('#pause').get_attribute('title') == 'Play motion'
    x, y = width // 2, height // 2
    place(x, y)
    original = holes()
    assert len(original) == 1
    still = frame()
    page.wait_for_timeout(160)
    assert frame() == still
    end = x + 98
    if touch:
        session = page.context.new_cdp_session(page)
        def touch_event(event, *points):
            session.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=list(points)))
        touch_event('touchStart', dict(x=x, y=y))
        # An instant jump makes Chromium swallow the next tap. Move like a finger.
        for step in range(1, 8):
            touch_event('touchMove', dict(x=x + (end - x) * step / 7, y=y))
            page.wait_for_timeout(16)
        touch_event('touchEnd')
        # Let Chromium finish the synthetic gesture before tapping Copy link.
        page.wait_for_timeout(400)
    else:
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(end, y, steps=5)
        page.mouse.up()
    moved = holes()
    assert len(moved) == 1 and moved[0][0] > original[0][0] + .1
    place(end, y)
    assert not holes()
    canvas.focus()
    page.keyboard.press('Space')
    assert len(holes()) == 1
    for fx in (.23, .5, .85):
        place(width * fx, height * .38)
    saved = holes()
    assert len(saved) == 3
    page.goto(page.evaluate('window.link'))
    canvas.wait_for()
    assert holes() == saved
    click('#pause')
    page.wait_for_timeout(1300)
    active = frame()
    page.wait_for_timeout(450)
    assert frame() != active and len(holes()) == 3
    page.set_viewport_size(dict(width=height, height=width))
    page.wait_for_timeout(250)
    rotated = holes()
    assert len(rotated) == 3
    if not touch:
        assert max(abs(x) for x, _ in rotated) < .46
    click('#rebuild')
    assert not holes()
    assert not errors, errors
    page.close()
    print(width, 'touch' if touch else 'mouse', 'passed')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    exercise(browser, 390, 844, True)
    exercise(browser, 1440, 810, False)
    browser.close()
