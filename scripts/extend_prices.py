"""Append rebased adjusted returns, then a repeatable fictional final year."""
import csv
from datetime import date, datetime, timedelta, timezone
import json
from pathlib import Path
import random
import sys
from urllib.request import Request, urlopen

BASE = '2016-03-01'
LAST = '2026-05-23'
END = '2027-06-10'
FILE = Path(__file__).resolve().parents[1] / 'public' / 'history.json'


def cached(cache, name, url):
    path = cache / name
    if not path.exists():
        with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=45) as reply:
            path.write_bytes(reply.read())
    return path


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    prices = {d: row for d, row in json.loads(FILE.read_text()).items() if d <= BASE}
    series = []
    for i, ticker in enumerate(['AAPL', 'MSFT', 'SBUX', 'IBM']):
        url = (f'https://query2.finance.yahoo.com/v8/finance/chart/{ticker}'
               '?period1=1456704000&period2=1779753600&interval=1d')
        path = cached(cache, ticker + '-y.json', url)
        result = json.loads(path.read_text())['chart']['result'][0]
        if result['meta']['symbol'] != ticker:
            raise ValueError(f'Unexpected series for {ticker}')
        values = {datetime.fromtimestamp(t, timezone.utc).date().isoformat(): price
                  for t, price in zip(result['timestamp'], result['indicators']['adjclose'][0]['adjclose'])
                  if price}
        if '2026-05-22' not in values:
            raise ValueError(f'Incomplete data for {ticker}')
        # Preserve the value of every previously purchased unit across the join.
        scale = prices[BASE][i] / values[BASE]
        series.append({d: round(v * scale, 4) for d, v in values.items()})
    path = cached(cache, 'btc', 'https://raw.githubusercontent.com/coinmetrics/data/master/csv/btc.csv')
    with path.open() as f:
        btc = {r['time'][:10]: float(r['PriceUSD']) for r in csv.DictReader(f) if r['PriceUSD']}
    current = prices[BASE]
    day = date.fromisoformat(BASE)
    samples = []
    while day.isoformat() < LAST:
        day += timedelta(days=1)
        key = day.isoformat()
        prev = current
        current = [values.get(key, prev[i]) for i, values in enumerate(series)] + [btc[key]]
        prices[key] = current
        if key in series[0]:
            samples.append([v / u for u, v in zip(prev, current)])

    # A fictional scenario. Sample one historic daily return vector at a time
    # to retain cross-asset correlations. Only BTC changes on weekends.
    rng = random.Random(20270610)
    while day.isoformat() < END:
        day += timedelta(days=1)
        returns = rng.choice(samples)
        current = [round(v * returns[i], 4) if i == 4 or day.weekday() < 5 else v
                   for i, v in enumerate(current)]
        prices[day.isoformat()] = current
    FILE.write_text(json.dumps(prices, separators=(',', ':')))


if __name__ == '__main__':
    build(Path(sys.argv[1]))
