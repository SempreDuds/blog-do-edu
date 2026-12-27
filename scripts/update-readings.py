"""Read public aggregate statistics without incrementing the counters."""
import concurrent.futures
import datetime
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from xml.etree import ElementTree as ET
from zoneinfo import ZoneInfo


def article_urls(sitemap):
    root = ET.parse(sitemap).getroot()
    articles = {}
    for node in root.findall('{*}url/{*}loc'):
        url = urlsplit(node.text)
        match = re.fullmatch(r'/blog-do-edu/blog/([a-z0-9-]+)/', url.path)
        if url.netloc == 'sempreduds.github.io' and match:
            articles[match.group(1)] = url.netloc + url.path.rstrip('/')
    return articles


def get_count(urn):
    request = Request('https://hits.sh/api/urns/' + urn, headers={'Accept': 'application/json', 'User-Agent': 'Blog-do-Edu-aggregate-rank/1.0'})
    try:
        with urlopen(request, timeout=18) as response:
            result = json.load(response)
        count = result.get('total')
        if type(count) is not int or count < 0:
            raise ValueError('Invalid counter value')
        return count
    except HTTPError as error:
        if error.code == 404:
            return 0  # The provider returns 404 for an unstarted counter.
        raise


def main():
    urls = article_urls(Path('public/sitemap.xml'))
    if not urls:
        raise RuntimeError('No canonical article URLs found in sitemap')
    entries, failed = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(get_count, urn): slug for slug, urn in urls.items()}
        for future in concurrent.futures.as_completed(futures):
            slug = futures[future]
            try:
                entries.append({'slug': slug, 'views': future.result()})
            except Exception as exc:
                print(f'{slug}: {exc}', file=sys.stderr)
                failed.append(slug)
    entries.sort(key=lambda entry: (-entry['views'], entry['slug']))
    # Do not publish an incomplete ranking if the provider fails.
    payload = {'available': not failed, 'entries': entries if not failed else [], 'total': sum(entry['views'] for entry in entries) if not failed else 0, 'updated': datetime.datetime.now(ZoneInfo('America/Sao_Paulo')).strftime('%d/%m/%Y às %H:%M')}
    Path('data').mkdir(exist_ok=True)
    Path('data/readings.json').write_text(json.dumps(payload, ensure_ascii=False), encoding='utf-8')
    print(f'{len(entries)} counters checked, {len(failed)} unavailable.')


if __name__ == '__main__':
    main()
