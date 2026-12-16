# Contributing

Start with a small issue or pull request. For historical additions include the event date, when it became public, source, reuse rights and any transformations. Identify fictional material. For simulation changes describe the assumption and one way it could fail.

Run the server in README. In a clean browser profile buy $100 of Apple, advance a year and sell. Expect about $7,053.07. Verify Bitcoin is unavailable before July 18, 2010. Write a note, advance to June 10, 2027, begin another life from the automatic prompt and reload. Check for $1,000, no positions and the same note.

Keep contributions free of secrets, tracking and real financial transactions. A project code license is still to be selected by the owner.

## Historical news

The static game already contains the archive. To rebuild with Python 3.10+ from the repository root, run

```sh
python3 -m venv .venv
.venv/bin/python -m pip install lxml
.venv/bin/python scripts/news.py .news-cache
```

The importer retrieves missing monthly Current events pages sequentially, then checks day coverage before writing yearly JSON. Reuse the cache for offline builds or select a new cache directory to refresh the snapshot. A fresh download may change results because Wikipedia is editable. Review the diff for unexpected dates, hindsight and attribution before committing. Do not commit the HTML cache.

Rows contain an ISO date, topic, summary, up to three cited outlet labels, and optionally an editor’s source URL. The Wikipedia day URL is derived from the date. Source labels are extracted automatically and may be incomplete. Each editor’s brief in scripts/supplement.json should have an independently checked date and HTTPS citation. Use the existing topic names. Fictional briefs in scripts/scenario.json must be dated after the historical cutoff. To extend coverage, update the import bounds, the game clock and the market series together.

Run `python3 scripts/extend_prices.py .price-cache` to rebuild the market extension from the original history.json baseline through March 1, 2016. This fetches adjusted stock data and BTC quotes if absent from the cache. Use the same cached inputs for repeatable results. The script keeps all original history through the baseline, carries stock prices over closed days, and switches to simulated returns on May 24, 2026. Check source terms before redistributing data.

With the local server running, run the browser checks in a second terminal.

```sh
.venv/bin/python -m pip install playwright
.venv/bin/python -m playwright install chromium
.venv/bin/python tests/news.py
.venv/bin/python tests/social.py
.venv/bin/python tests/shutdown.py
.venv/bin/python tests/timeline.py
```
