import os, sys, unittest
from datetime import datetime, timezone
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "scripts"))
import fetch_live as F

AT = datetime(2026, 12, 22, 8, tzinfo=timezone.utc)
RSS = """<rss xmlns:media="http://search.yahoo.com/mrss/"><channel>
<item><title><![CDATA[Bill &amp; budget]]></title><link>https://x.my/1</link><pubDate>Tue, 22 Dec 2026 15:00:00 +0800</pubDate><description>&lt;p&gt;Text&lt;/p&gt;</description><media:content url="https://x.my/a.jpg"/></item>
<item><title>Old</title><link>https://x.my/2</link><pubDate>Tue, 01 Dec 2026 15:00:00 +0800</pubDate></item>
<item><title>Undated</title><link>https://x.my/3</link></item>
<item><title>Bad link</title><link>javascript:alert(1)</link><pubDate>Tue, 22 Dec 2026 15:00:00 +0800</pubDate></item>
</channel></rss>"""


class T(unittest.TestCase):
    def test_rss(self):
        r = F.parse_rss(RSS, "X", AT)
        self.assertEqual(r, [{"title": "Bill & budget", "link": "https://x.my/1", "date": "2026-12-22T07:00:00Z", "desc": "Text", "img": "https://x.my/a.jpg", "source": "X"}])

    def test_rss_empty_fails(self):
        with self.assertRaises(ValueError):
            F.parse_rss("<rss><channel/></rss>", "X", AT)

    def test_yoy_drops_months_without_base(self):
        rows = [{"date": "2025-01-01", "index": 100}, {"date": "2026-01-01", "index": 102}, {"date": "2026-02-01", "index": 103}]
        self.assertEqual(F.yoy(rows), [{"date": "2026-01-01", "value": 2.0}])

    def test_gdelt_languages(self):
        a = {"url": "https://x.my", "seendate": "20261217T100000Z", "domain": "x.my"}
        out = F.parse_gdelt_articles({"articles": [{**a, "title": "A", "language": "Malay"}, {**a, "title": "B", "language": "Chinese"}]})
        self.assertEqual([x["title"] for x in out], ["A"])

    def test_failure_keeps_last_good_copy_and_time(self):
        def bad(): raise OSError("down")
        prev = {"a": {"fetched": "2026-12-21T00:00:00Z", "ok": True, "data": [1]}}
        s = F.collect({"a": bad, "b": lambda: [2], "c": bad}, prev, AT)
        self.assertEqual(s["a"], {"fetched": "2026-12-21T00:00:00Z", "ok": False, "data": [1]})
        self.assertEqual(s["b"], {"fetched": "2026-12-22T08:00:00Z", "ok": True, "data": [2]})
        self.assertNotIn("c", s)


if __name__ == "__main__":
    unittest.main()
