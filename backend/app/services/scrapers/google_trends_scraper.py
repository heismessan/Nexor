from pytrends.request import TrendReq
from typing import List
import time

class GoogleTrendsScraper:

    CATEGORIES = [
        "wireless earbuds", "led strip lights", "posture corrector",
        "gel nail kit", "portable blender", "smart watch",
        "resistance bands", "phone case", "compression socks",
        "bamboo cutting board", "stanley cup", "beard trimmer",
    ]

    COUNTRIES = ["FR", "US", "GB", "DE", "SN", "CI"]

    def get_trending_keywords(self, country: str = "FR") -> List[dict]:
        try:
            pytrends = TrendReq(hl="fr-FR", tz=0)
            results = []

            for keyword in self.CATEGORIES:
                try:
                    pytrends.build_payload(
                        [keyword],
                        cat=0,
                        timeframe="today 3-m",
                        geo=country,
                    )
                    data = pytrends.interest_over_time()

                    if data.empty:
                        continue

                    values = data[keyword].tolist()
                    if not values:
                        continue

                    current = values[-1]
                    previous = values[0] if len(values) > 1 else current
                    growth = ((current - previous) / previous * 100) if previous > 0 else 0

                    results.append({
                        "keyword":  keyword,
                        "country":  country,
                        "volume":   int(current * 10000),
                        "growth":   round(growth, 1),
                        "trend":    "up" if growth > 5 else "down" if growth < -5 else "stable",
                    })

                    time.sleep(1)  # Éviter le rate limiting

                except Exception as e:
                    print(f"⚠️ Google Trends error for '{keyword}': {e}")
                    continue

            return results

        except Exception as e:
            print(f"❌ Google Trends error: {e}")
            return []