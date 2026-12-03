"""Capture the entry's screenshots from the running game (start it first: node serve.ts --port 8741).

Reads shots.json at the repository root, opens each item's query in headless Chromium at 1280x800, waits for
the page to raise window.__shotReady, and saves a JPEG under 256 KiB into screenshots/.

Usage: python3 tools/capture_shots.py [--base http://localhost:8741] [--out screenshots] [--only name]
"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIMIT = 256 * 1024


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://localhost:8741')
    ap.add_argument('--out', default=os.path.join(ROOT, 'screenshots'))
    ap.add_argument('--only')
    args = ap.parse_args()
    shots = json.load(open(os.path.join(ROOT, 'shots.json')))
    os.makedirs(args.out, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for shot in shots:
            if args.only and shot['name'] != args.only:
                continue
            page = browser.new_page(viewport={'width': 1280, 'height': 800})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
            page.goto(args.base + '/' + shot['query'])
            page.wait_for_function('window.__shotReady === true', timeout=30000)
            page.wait_for_timeout(300)
            path = os.path.join(args.out, shot['name'])
            for quality in (92, 88, 84, 80, 75, 70):
                data = page.screenshot(type='jpeg', quality=quality)
                if len(data) <= LIMIT:
                    break
            open(path, 'wb').write(data)
            print(f"{shot['name']}: {len(data) // 1024} KiB at q{quality}" + (f"  ERRORS: {errors}" if errors else ''))
            page.close()
        browser.close()


if __name__ == '__main__':
    sys.exit(main())
