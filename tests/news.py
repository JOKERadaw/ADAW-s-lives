"""Run against the local game with python tests/news.py."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.on("dialog", lambda dialog: dialog.accept())
    page.goto(os.getenv("GAME_URL", "http://localhost:3000"))
    find = page.locator
    news = find('footer [title=News]')
    query = find('[name=query]')
    results = find('.results')
    first = find('.brief').first
    news.click()
    expect(first.locator("time")).to_have_attribute("datetime", "2010-01-01")
    query.fill("iPad")
    expect(results).to_contain_text("No matches")
    find('aside .row button').nth(2).click()
    expect(first).to_contain_text("Steve Jobs")
    expect(first.locator("a")).to_have_attribute(
        "href", "https://en.wikipedia.org/wiki/Portal:Current_events/2010_January_27")
    find('[name=topic]').select_option('Sport')
    expect(results).to_contain_text("No matches")
    find('[name=topic]').select_option('Science')
    find('.range').click()
    find('[name=finish]').fill('2010-01-26')
    expect(results).to_contain_text("No matches")
    find('[name=finish]').fill('2010-01-27')
    first.get_by_role("button", name="+ Notebook").click()
    find('footer [title=Notebook]').click()
    notes = find("main textarea").input_value()
    assert "iPad" in notes
    news.click()
    find('.tools button[type=reset]').click()
    find('.pager button').last.click()
    expect(find(".pager")).to_contain_text("Page 2")
    find('[name=order]').select_option("old")
    expect(first.locator("time")).to_have_attribute("datetime", "2009-01-01")
    query.fill("OpenAI")
    expect(results).to_contain_text("No matches")
    for _ in range(5):
        find("aside .row button").last.click()
    expect(results).to_contain_text("No matches")
    find("aside .row button").last.click()
    expect(first).to_contain_text("OpenAI announces")
    expect(first.locator('a')).to_have_attribute("href", "https://openai.com/index/introducing-openai/")
    find("aside .row button").last.click()
    expect(find("#rebirth")).not_to_be_visible()
    # Cross the old archive boundary and stop one day before shutdown.
    find('footer [title=Exchange]').click()
    for _ in range(10):
        find("aside .row button").last.click()
    for _ in range(4):
        find("aside .row button").nth(2).click()
    find("aside .row button").nth(1).click()
    find("aside .row button").first.click()
    expect(find("aside")).to_contain_text("Jun 9, 2027")
    expect(find("main article")).to_contain_text("Simulated prices")
    news.click()
    find('.tools button[type=reset]').click()
    expect(first.locator("time")).to_have_attribute("datetime", "2027-06-09")
    expect(first).to_contain_text("Fiction")
    expect(first.locator("a")).to_have_count(0)
    first.locator(".share").click()
    expect(find("blockquote")).to_contain_text("Fiction")
    expect(find("#shutdown")).not_to_be_visible()
    find("aside .row button").first.click()
    expect(find("#shutdown")).to_be_visible()
    expect(find("#rebirth")).to_be_visible(timeout=8000)
    expect(find("#life-summary")).to_contain_text("Jun 10, 2027")
    page.reload()
    find("#rebirth [value=cancel]").click()
    news.click()
    find('.tools button[type=reset]').click()
    expect(first.locator("time")).to_have_attribute("datetime", "2027-06-10")
    find('footer [title=Calendar]').click()
    find("article button").click()
    find("#reflection").fill("Watch Apple in January")
    find("#rebirth .primary").click()
    news.click()
    query.fill("OpenAI")
    expect(results).to_contain_text("No matches")
    page.reload()
    find('footer [title=Notebook]').click()
    notes = find("main textarea").input_value()
    assert "iPad" in notes and "Watch Apple in January" in notes
    find('footer [title=Exchange]').click()
    page.get_by_text("Search news for Apple").click()
    expect(query).to_have_value("Apple")
    query.fill("BTC")
    expect(first).to_contain_text("Bitcoin", ignore_case=True)
    page.set_viewport_size({"width": 375, "height": 750})
    find('.range').click()
    find('.today').click()
    expect(results).to_contain_text("No matches")
    assert find("section").evaluate("el => el.scrollWidth <= el.clientWidth")
    query.fill("")
    find("aside .row button").first.click()
    expect(first.locator("time")).to_have_attribute("datetime", "2010-01-02")
    expect(find("[name=start]")).to_have_value("2010-01-02")
    assert not errors, errors


with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which("chromium")) as browser:
        check(browser.new_page())
        print("News checks passed")
