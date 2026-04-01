import httpx
import base64
from typing import List, Optional
from app.core.config import settings

class EbayScraper:

    def __init__(self):
        self.sandbox = settings.EBAY_SANDBOX
        self.base_url = (
            "https://api.sandbox.ebay.com"
            if self.sandbox
            else "https://api.ebay.com"
        )
        self.token_url = (
            "https://api.sandbox.ebay.com/identity/v1/oauth2/token"
            if self.sandbox
            else "https://api.ebay.com/identity/v1/oauth2/token"
        )
        self._access_token: Optional[str] = None

    async def get_access_token(self) -> str:
        if self._access_token:
            return self._access_token

        print(f"Client ID utilisé: '{settings.EBAY_CLIENT_ID}'")
        print(f"Client Secret utilisé: '{settings.EBAY_CLIENT_SECRET}'")
        credentials = f"{settings.EBAY_CLIENT_ID}:{settings.EBAY_CLIENT_SECRET}"
        encoded = base64.b64encode(credentials.encode()).decode()

        async with httpx.AsyncClient() as client:
            res = await client.post(
                self.token_url,
                headers={
                    "Authorization": f"Basic {encoded}",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                data={
                    "grant_type": "client_credentials",
                    "scope": "https://api.ebay.com/oauth/api_scope",
                },
            )

            print(f"eBay token response: {res.status_code} — {res.text[:300]}")

            if res.status_code != 200:
                print(f"❌ eBay token error: {res.status_code}")
                return None

            data = res.json()
            self._access_token = data.get("access_token")
            return self._access_token
            

    async def search_trending_products(
        self,
        category: str = "",
        limit: int = 50,
    ) -> List[dict]:
        token = await self.get_access_token()
        if not token:
            print("❌ eBay: impossible d'obtenir le token")
            return []

        params = {
            "limit": limit,
            "sort": "bestMatch",
        }
        if category:
            params["q"] = category

        async with httpx.AsyncClient() as client:
            res = await client.get(
                f"{self.base_url}/buy/browse/v1/item_summary/search",
                headers={
                    "Authorization": f"Bearer {token}",
                    "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
                    "Content-Type": "application/json",
                },
                params=params,
            )

            if res.status_code != 200:
                print(f"❌ eBay API error: {res.status_code} — {res.text[:200]}")
                return []

            data = res.json()
            items = data.get("itemSummaries", [])
            return self._parse_items(items)

    def _parse_items(self, items: list) -> List[dict]:
        results = []
        for item in items:
            try:
                price_info = item.get("price", {})
                price = float(price_info.get("value", 0)) if price_info else None

                image = item.get("image", {})
                image_url = image.get("imageUrl") if image else None

                categories = item.get("categories", [])
                category = categories[0].get("categoryName") if categories else None

                condition = item.get("condition", "")
                seller = item.get("seller", {})

                results.append({
                    "title":          item.get("title", "")[:255],
                    "platform":       "ebay",
                    "platform_id":    item.get("itemId"),
                    "url":            item.get("itemWebUrl"),
                    "image_url":      image_url,
                    "category":       category,
                    "price":          price,
                    "currency":       price_info.get("currency", "USD") if price_info else "USD",
                    "sales_count":    0,
                    "rating":         None,
                    "reviews_count":  0,
                    "score":          None,
                    "margin_estimate":None,
                    "trend":          "stable",
                    "trend_pct":      0.0,
                })
            except Exception as e:
                print(f"⚠️ eBay parse error: {e}")
                continue

        return results