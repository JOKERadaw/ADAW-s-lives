"""Check the ending with real browser animation and Web Audio."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect


def check(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    # Sample the final mix before it reaches the browser's audio device.
    page.add_init_script("""{
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function(target,...args) {
        if(target === this.context.destination) {
          window.mix = this.context.createAnalyser();
          connect.call(this, mix);
        }
        return connect.call(this,target,...args);
      };
      window.level = () => {
        const samples = new Float32Array(mix.fftSize);
        mix.getFloatTimeDomainData(samples);
        return Math.max(...samples.map(Math.abs));
      };
    }""")
    page.goto(os.getenv("GAME_URL", "http://localhost:3000"))
    find = page.locator
    ending = find("#shutdown")
    rebirth = find("#rebirth")

    def reach_end():
        for _ in range(18):
            find("aside .row button").last.click()
        expect(ending).to_be_visible()
        expect(find("aside")).to_contain_text("Jun 10, 2027")
        expect(rebirth).not_to_be_visible()

    reach_end()
    page.wait_for_function("window.mix && level() > 0.01", timeout=2500)
    assert page.evaluate("document.querySelector('#desktop').getAnimations().some(a=>a.effect.getKeyframes().some(k=>k.translate))")
    find("#mute-ending").click()
    page.wait_for_function("level() < 0.001", timeout=1200)
    find("#mute-ending").click()
    page.wait_for_function("level() > 0.01", timeout=1200)
    page.wait_for_function("getComputedStyle(document.querySelector('#desktop')).opacity === '0'")
    expect(rebirth).to_be_visible(timeout=6000)
    expect(rebirth).to_contain_text("AI alignment problem")
    expect(rebirth).to_contain_text("Your medicine never arrived")
    find("#real-world summary").click()
    expect(find("#real-world a")).to_have_count(4)
    for link in find("#real-world a").all():
        assert link.get_attribute("href").startswith("https://")
        assert link.get_attribute("target") == "_blank"
        assert "noopener" in link.get_attribute("rel")
    assert page.evaluate("mix.context.state") == "closed"
    page.reload()
    expect(rebirth).to_be_visible()
    expect(ending).not_to_be_visible()
    find("#rebirth .primary").click()
    find('footer [title=Notebook]').click()
    find("main summary").click()
    expect(find("main .real-world a")).to_have_count(4)
    page.emulate_media(reduced_motion="reduce")
    reach_end()
    assert page.evaluate("getComputedStyle(document.querySelector('#desktop')).animationName") == "fade-out"
    find("#skip-ending").click()
    expect(rebirth).to_be_visible(timeout=1000)
    find("#rebirth .primary").click()
    page.evaluate("window.AudioContext = undefined")
    reach_end()
    expect(find("#mute-ending")).not_to_be_visible()
    page.keyboard.press("Escape")
    expect(rebirth).to_be_visible(timeout=1000)
    find("#rebirth .primary").click()
    expect(find("footer span")).to_contain_text("Life 4")
    assert not errors, errors


with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which("chromium")) as browser:
        check(browser.new_page())
        print("Shutdown checks passed")
