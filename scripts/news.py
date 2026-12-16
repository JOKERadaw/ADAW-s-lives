"""Rebuild the dated news archive from Wikipedia's Current events portal."""
import calendar
from collections import Counter
import datetime as dt
import json
from pathlib import Path
import re
import sys
import time
from urllib.request import Request, urlopen

from lxml import html

START = dt.date(2009, 1, 1)
END = dt.date(2026, 5, 23)
OUTPUT = Path(__file__).resolve().parents[1] / 'public' / 'news'
AGENT = "ADAWsLives/0.2 (https://github.com/JOKERadaw/ADAW-s-lives; historical simulation)"


def months():
    for year in range(START.year, END.year + 1):
        for month in range(1, 13):
            if dt.date(year, month, 1) <= END:
                yield year, month


def fetch(cache):
    cache.mkdir(parents=True, exist_ok=True)
    for year, month in months():
        target = cache / f'{year}-{month:02}.html'
        if target.exists():
            continue
        url = f'https://en.wikipedia.org/wiki/Portal:Current_events/{calendar.month_name[month]}_{year}'
        for attempt in range(3):
            time.sleep(1 + 3 * attempt)
            try:
                with urlopen(Request(url, headers={'User-Agent': AGENT}), timeout=30) as resp:
                    data = resp.read()
                if b'current-events-content' not in data:
                    raise ValueError(f'Unexpected markup from {url}')
                target.write_bytes(data)
                print(target, flush=True)
                break
            except (OSError, ValueError) as error:
                if attempt == 2:
                    raise
                print(url, error, flush=True)


def topic(heading):
    for pattern, category in [
        ('business|econom|financ', 'Business'),
        ('science|technolog|space', 'Science'),
        ('sport', 'Sport'),
        ('health|environ|medicine', 'Health'),
        ('politic|election', 'Politics'),
        ('arts?|media|culture|television|religion|entertain', 'Culture'),
        ('disaster|accident|weather', 'Disasters'),
        ('law|crime', 'Law'),
    ]:
        if re.search(pattern, heading, re.I):
            return category
    return 'World'


def clean(s):
    return ' '.join(s.split()).strip()


def parse(path):
    root = html.fromstring(path.read_text(encoding='utf-8'))
    for day in root.xpath('//*[contains(@class,"vevent")]'):
        raw = day.xpath('.//*[contains(@class,"dtstart")]/text()')[0]
        date = dt.date.fromisoformat(raw)
        if date.strftime('%Y-%m') != path.stem:
            raise ValueError(f'Unexpected day {raw} in {path}')
        if not START <= date <= END:
            continue
        category = 'World'
        seen = set()
        for el in day.xpath('.//div[contains(@class,"current-events-content-heading")] | .//*[contains(@class,"description")]//*[self::li or self::dd]'):
            if el.tag == 'div':
                category = topic(el.text_content())
                continue
            if el.xpath('.//ul | .//dl'):
                continue
            # Keep source labels for searching. Use the daily portal as the
            # citation instead of directing players to arbitrary old domains.
            labels = []
            for a in el.xpath('.//a[contains(@class,"external")]'):
                label = clean(a.text_content()).strip('() ')
                if 1 < len(label) < 70 and not label.startswith(('http', '[')):
                    labels.append(label)
                a.drop_tree()
            for a in el.xpath('.//sup | .//style | .//script'):
                a.drop_tree()
            body = clean(el.text_content()).rstrip(' ,;')
            parent = el.getparent().getparent()
            if parent.tag in ('li', 'dd'):
                context = clean(''.join(parent.xpath('./text()|./a/text()'))).strip(': ')
                if 2 < len(context) < 90 and not body.startswith(context):
                    body = context + ': ' + body
            # Later editors sometimes turn ongoing conflicts into dated ranges.
            body = re.sub(r' ?\(\d{4}[–-](20\d{2})\)',
                          lambda m: '' if int(m[1]) > date.year else m[0], body)
            if len(body) < 24 or body in seen:
                continue
            # A later edit to this recap gives away the rest of the season.
            if raw == '2010-10-16' and body.startswith('The #18-ranked Wisconsin'):
                body = body.split(' The victory provided')[0]
            seen.add(body)
            tag = category
            if category == 'World':
                if re.search(r'\b(bitcoins?|stock market|wall street|microsoft|apple inc|starbucks|ibm)\b', body, re.I):
                    tag = 'Business'
                elif re.search(r'\b(ipad|iphone|artificial intelligence|nasa|scientists|space shuttle)\b', body, re.I):
                    tag = 'Science'
            yield [raw, tag, body, list(dict.fromkeys(labels))[:3]]


def build(cache):
    by_year = {}
    for year, month in months():
        records = list(parse(cache / f'{year}-{month:02}.html'))
        if not records:
            raise ValueError(f'Empty month {year}-{month}')
        by_year.setdefault(year, []).extend(records)
    for row in json.loads(Path(__file__).with_name('supplement.json').read_text(encoding='utf-8')):
        day = dt.date.fromisoformat(row[0])
        if not START <= day <= END or not row[4].startswith('https://'):
            raise ValueError(f'Invalid supplement {row}')
        by_year[day.year].append(row)
    counts = Counter(row[0] for rows in by_year.values() for row in rows)
    missing = [d.isoformat() for i in range((END - START).days + 1)
               if (d := START + dt.timedelta(days=i)).isoformat() not in counts]
    print(sum(counts.values()), 'briefs;', len(counts), 'days. Missing:', missing[:20])
    if missing:
        raise ValueError('Check missing days before publishing')
    # Fiction is deliberately excluded from historical coverage checks.
    for row in json.loads(Path(__file__).with_name('scenario.json').read_text(encoding='utf-8')):
        day = dt.date.fromisoformat(row[0])
        if not END < day <= dt.date(2027, 6, 10):
            raise ValueError(f'Invalid scenario date {day}')
        by_year.setdefault(day.year, []).append(row)
    OUTPUT.mkdir(exist_ok=True)
    for year, records in by_year.items():
        rows = [json.dumps(row, ensure_ascii=False) for row in sorted(records, key=lambda row: row[0])]
        (OUTPUT / f'{year}.json').write_text('[\n' + ',\n'.join(rows) + '\n]\n', encoding='utf-8')


if __name__ == '__main__':
    cache = Path(sys.argv[1])
    fetch(cache)
    build(cache)
