"""Social and mail integration tests. Run with the static server on port 3000."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect


def check(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.on("dialog", lambda d: d.accept())
    page.set_default_timeout(4000)
    page.goto(os.getenv("GAME_URL", "http://localhost:3000"))
    find = page.locator
    social = find("footer [title=Social]")
    mail = find("footer [title=Mail]")
    day = find("aside button").first
    post = find(".compose textarea")
    send = find(".compose .primary")
    social.click()
    post.fill("What if an AI passes the safety tests by accident? <em>hi</em>")
    send.click()
    expect(find(".entry em")).to_have_count(0)
    expect(find(".entry").first).to_contain_text("Advance one day")
    day.click()
    expect(find(".response")).to_contain_text("Maya Chen")
    expect(find(".response")).to_contain_text("goal")
    expect(find(".unread")).to_have_text("1")
    mail.click()
    find(".mailRow").first.click()
    expect(find(".unread")).to_have_count(0)
    find(".private select").select_option("share")
    post.fill("Would you introduce me to the lab?")
    send.click()
    page.reload()
    day.click()
    mail.click()
    find(".mailRow").first.click()
    expect(find(".dialogue")).to_contain_text("Share a news brief")
    social.click()
    post.fill("Which countries will benefit from this?")
    find(".attach").click()
    find(".share").first.click()
    expect(post).to_have_value("Which countries will benefit from this?")
    expect(find("blockquote")).to_contain_text("Wikipedia")
    send.click()
    day.click()
    find(".response button").first.click()
    find(".private select").select_option("share")
    post.fill("Can you share this story?")
    send.click()
    day.click()
    expect(find(".dialogue")).to_contain_text("signed up")
    social.click()
    expect(find(".socialHead")).to_contain_text("86 followers")
    post.fill("A month from here I expect Apple to rise.")
    find(".compose select").select_option("0,1")
    send.click()
    expect(find(".forecast")).to_contain_text("Feb 4, 2010")
    find("aside button").last.click()
    expect(find(".forecast")).not_to_contain_text("Check on")
    record = page.evaluate("s.social.posts.at(-1).call")
    assert record["close"] == page.evaluate("prices['2010-02-04'][0]")
    assert record["result"] == (1 if record["close"] > record["open"] else -1)
    followers = page.evaluate("s.social.followers")
    day.click()
    assert followers == page.evaluate("s.social.followers")
    page.set_viewport_size({"width": 375, "height": 750})
    for target in ["section", "footer", ".network"]:
        assert find(target).evaluate("e => e.scrollWidth <= e.clientWidth"), target
    find("footer [title=Calendar]").click()
    find("article button").click()
    social.click()
    expect(find(".socialHead")).to_contain_text("0 followers")
    expect(find(".forecast")).to_have_count(0)
    mail.click()
    expect(find(".mailRow").first).to_contain_text("Start a conversation")
    for i, outcome in enumerate(["34%", "fair comparison", "shift manager"]):
        mail.click()
        find(".mailRow").nth(i).click()
        find(".private select").select_option("research")
        post.fill("Can we work together?")
        send.click()
        day.click()
        find(".decisions button").last.click()
        day.click()
        expect(find(".dialogue")).to_contain_text(outcome)
    assert not errors, errors


with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which("chromium")) as browser:
        check(browser.new_page())
        print("Social checks passed")
