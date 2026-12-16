"""Offline checks for continuous market coverage and dated archive boundaries."""
from datetime import date, timedelta
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
prices = json.loads((root / 'public/history.json').read_text())
day = date(2016, 3, 1)
cutoff = date(2026, 5, 23)
end = date(2027, 6, 10)
assert prices[str(day)] == [100.53, 52.58, 60.04, 134.37, 432.807867153711]
assert list(prices) == sorted(prices) and max(prices) == str(end)
assert prices['2016-03-02'] != prices['2016-03-01']
fiction = json.loads((root / 'scripts/scenario.json').read_text())
assert max(row[0] for row in fiction) == str(end)
assert all(row[0] > str(cutoff) for row in fiction)
seen = set()
later = []
for year in range(day.year, end.year + 1):
    rows = json.loads((root / f'public/news/{year}.json').read_text())
    assert rows == sorted(rows, key=lambda row: row[0])
    for row in rows:
        assert row[0].startswith(str(year))
        seen.add(row[0])
        if row[0] > str(cutoff):
            later.append(row)
assert later == fiction
while day <= end:
    key = str(day)
    assert len(prices[key]) == 5 and all(price > 0 for price in prices[key]), key
    if day <= cutoff:
        assert key in seen, key
    day += timedelta(days=1)
print("Timeline checks passed")
