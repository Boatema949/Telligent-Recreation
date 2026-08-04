#!/usr/bin/env python3
import sys
from urllib import request, error, parse

HOST = 'http://localhost:8000'
PAGE = '/' + parse.quote('Index Recreation.html')

def fetch(url, timeout=10):
    try:
        with request.urlopen(url, timeout=timeout) as r:
            return r.status, r.read().decode('utf-8', errors='replace')
    except error.HTTPError as e:
        return e.code, ''
    except Exception as e:
        return None, str(e)

if __name__ == '__main__':
    page_url = HOST + PAGE
    print('Fetching', page_url)
    status, body = fetch(page_url)
    print('Page status:', status)
    found = '<script src="https://cdn.tailwindcss.com">' in body or 'cdn.tailwindcss' in body
    print('Tailwind tag present in served HTML:', found)

    cdn_url = 'https://cdn.tailwindcss.com'
    print('Fetching CDN URL:', cdn_url)
    status2, body2 = fetch(cdn_url)
    print('CDN status:', status2)
    if isinstance(body2, str) and len(body2) > 0:
        print('CDN content snippet:', body2[:80].replace('\n',' '))
    sys.exit(0)
