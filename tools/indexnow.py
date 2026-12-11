"""Tell Bing (and other IndexNow search engines) that pages changed.

Run it after the change is live (pushed and deployed), for example:

    python tools/indexnow.py https://harmansharma.in/blog/new-post/ https://harmansharma.in/blog/
    python tools/indexnow.py --sitemap      # every URL in sitemap.xml

Bing's index also feeds ChatGPT search and Copilot, so new posts get picked up sooner.
The key file at the site root (<KEY>.txt) proves the site owns this key. Don't delete it.
"""
import json
import re
import sys
import urllib.request
from pathlib import Path

HOST = "harmansharma.in"
KEY = "d0566c87b3dcd8322c25ef5ce4491c34"
ROOT = Path(__file__).resolve().parent.parent


def main(args):
    if args == ["--sitemap"]:
        urls = re.findall(r"<loc>(.*?)</loc>", (ROOT / "sitemap.xml").read_text(encoding="utf-8"))
    else:
        urls = args
    urls = [u for u in urls if u.startswith(f"https://{HOST}/")]
    if not urls:
        sys.exit(__doc__)
    body = json.dumps({
        "host": HOST,
        "key": KEY,
        "keyLocation": f"https://{HOST}/{KEY}.txt",
        "urlList": urls,
    }).encode()
    req = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=body,
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f"IndexNow: {r.status} for {len(urls)} URL(s)")
    except urllib.error.HTTPError as e:
        # 200/202 = accepted; 403 = key file not live yet; 422 = URL not on this host
        sys.exit(f"IndexNow: {e.code} {e.read().decode(errors='replace')[:200]}")


if __name__ == "__main__":
    main(sys.argv[1:])
