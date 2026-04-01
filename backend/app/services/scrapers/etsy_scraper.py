import httpx
from typing import List
from app.core.config import settings

class EtsyScraper:

    BASE_URL = "https://openapi.etsy.com/v3"

    async def search_trending_products(
        self,
        keywords: str = "trending",
        limit: int = 50,
    ) -> List[dict]:
        if not settings.ETSY_API_KEY:
            print("❌ Etsy: clé API manquante")
            return []

        async with httpx.AsyncClient() as client:
            res = await client.get(
                f"{self.BASE_URL}/application/listings/active",
                headers={
                    "x-api-key": settings.ETSY_API_KEY,
                    "Accept": "application/json",
                },
                params={
                    "keywords":   keywords,
                    "limit":      limit,
                    "sort_on":    "score",
                    "sort_order": "desc",
                },
            )

            if res.status_code != 200:
                print(f"❌ Etsy API error: {res.status_code} — {res.text[:200]}")
                return []

            data = res.json()
            items = data.get("results", [])
            return self._parse_items(items)

    def _parse_items(self, items: list) -> List[dict]:
        results = []
        for item in items:
            try:
                price = item.get("price", {})
                price_val = float(price.get("amount", 0)) / float(price.get("divisor", 100)) if price else None

                images = item.get("images", [])
                image_url = images[0].get("url_570xN") if images else None

                results.append({
                    "title":          item.get("title", "")[:255],
                    "platform":       "etsy",
                    "platform_id":    str(item.get("listing_id")),
                    "url":            item.get("url"),
                    "image_url":      image_url,
                    "category":       item.get("taxonomy_path", [""])[0] if item.get("taxonomy_path") else None,
                    "price":          price_val,
                    "currency":       price.get("currency_code", "USD") if price else "USD",
                    "sales_count":    item.get("num_favorers", 0),
                    "rating":         None,
                    "reviews_count":  item.get("num_favorers", 0),
                    "score":          None,
                    "margin_estimate":None,
                    "trend":          "stable",
                    "trend_pct":      0.0,
                })
            except Exception as e:
                print(f"⚠️ Etsy parse error: {e}")
                continue

        return results