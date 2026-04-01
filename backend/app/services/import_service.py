import httpx
from sqlalchemy.orm import Session
from typing import Optional
from app.models.store_connection import StoreConnection, StoreTypeEnum
from app.models.product import Product

class ImportService:

    # ── SHOPIFY ──────────────────────────────────────────────────────────────

    @staticmethod
    async def import_to_shopify(
        connection: StoreConnection,
        product: Product,
        custom_title: str,
        custom_price: float,
        tags: str = "",
    ) -> dict:
        shop    = connection.shop_domain
        token   = connection.access_token
        url     = f"https://{shop}/admin/api/2024-01/products.json"

        payload = {
            "product": {
                "title":        custom_title,
                "body_html":    f"<p>Importé depuis {product.platform} via Nexor.</p>",
                "vendor":       product.platform.capitalize(),
                "product_type": product.category or "",
                "tags":         tags,
                "variants": [{
                    "price":    str(custom_price),
                    "currency": product.currency or "USD",
                }],
                "images": [{"src": product.image_url}] if product.image_url else [],
            }
        }

        async with httpx.AsyncClient() as client:
            res = await client.post(
                url,
                headers={
                    "X-Shopify-Access-Token": token,
                    "Content-Type": "application/json",
                },
                json=payload,
            )

        if res.status_code not in (200, 201):
            raise Exception(f"Shopify error: {res.status_code} — {res.text[:200]}")

        data = res.json()
        product_id = data["product"]["id"]
        return {
            "success":    True,
            "platform":   "shopify",
            "product_id": str(product_id),
            "url":        f"https://{shop}/admin/products/{product_id}",
        }

    # ── ETSY ─────────────────────────────────────────────────────────────────

    @staticmethod
    async def import_to_etsy(
        connection: StoreConnection,
        product: Product,
        custom_title: str,
        custom_price: float,
        tags: str = "",
    ) -> dict:
        token    = connection.access_token
        shop_id  = connection.shop_domain  # On stocke le shop_id ici pour Etsy

        tag_list = [t.strip() for t in tags.split(",") if t.strip()][:13]

        payload = {
            "title":        custom_title,
            "description":  f"Importé depuis {product.platform} via Nexor.",
            "price":        custom_price,
            "quantity":     10,
            "who_made":     "someone_else",
            "when_made":    "2020_2024",
            "is_supply":    False,
            "tags":         tag_list,
            "taxonomy_id":  1,  # Default: General
        }

        async with httpx.AsyncClient() as client:
            res = await client.post(
                f"https://openapi.etsy.com/v3/application/shops/{shop_id}/listings",
                headers={
                    "x-api-key":     connection.access_token,
                    "Authorization": f"Bearer {token}",
                    "Content-Type":  "application/json",
                },
                json=payload,
            )

        if res.status_code not in (200, 201):
            raise Exception(f"Etsy error: {res.status_code} — {res.text[:200]}")

        data = res.json()
        listing_id = data.get("listing_id")
        return {
            "success":    True,
            "platform":   "etsy",
            "product_id": str(listing_id),
            "url":        f"https://www.etsy.com/listing/{listing_id}",
        }

    # ── EBAY ─────────────────────────────────────────────────────────────────

    @staticmethod
    async def import_to_ebay(
        connection: StoreConnection,
        product: Product,
        custom_title: str,
        custom_price: float,
        tags: str = "",
    ) -> dict:
        token = connection.access_token

        payload = {
            "availability": {
                "shipToLocationAvailability": {
                    "quantity": 10
                }
            },
            "condition": "NEW",
            "product": {
                "title":       custom_title,
                "description": f"Importé depuis {product.platform} via Nexor.",
                "imageUrls":   [product.image_url] if product.image_url else [],
                "aspects":     {},
            },
        }

        sku = f"nexor-{product.id[:8]}"

        async with httpx.AsyncClient() as client:
            # Créer l'inventory item
            res = await client.put(
                f"https://api.ebay.com/sell/inventory/v1/inventory_item/{sku}",
                headers={
                    "Authorization":  f"Bearer {token}",
                    "Content-Type":   "application/json",
                    "Content-Language": "en-US",
                },
                json=payload,
            )

        if res.status_code not in (200, 201, 204):
            raise Exception(f"eBay error: {res.status_code} — {res.text[:200]}")

        return {
            "success":    True,
            "platform":   "ebay",
            "product_id": sku,
            "url":        f"https://www.ebay.com/sl/list",
        }

    # ── DISPATCH ─────────────────────────────────────────────────────────────

    @staticmethod
    async def import_product(
        db: Session,
        user_id: str,
        product_id: str,
        store_connection_id: str,
        custom_title: str,
        custom_price: float,
        tags: str = "",
    ) -> dict:
        # Récupérer le produit
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise Exception("Produit introuvable.")

        # Récupérer la connexion boutique
        connection = db.query(StoreConnection).filter(
            StoreConnection.id      == store_connection_id,
            StoreConnection.user_id == user_id,
            StoreConnection.is_active == True,
        ).first()
        if not connection:
            raise Exception("Boutique non connectée ou inactive.")

        # Dispatcher selon le type
        if connection.store_type == StoreTypeEnum.shopify:
            return await ImportService.import_to_shopify(
                connection, product, custom_title, custom_price, tags
            )
        elif connection.store_type == StoreTypeEnum.etsy:
            return await ImportService.import_to_etsy(
                connection, product, custom_title, custom_price, tags
            )
        elif connection.store_type == StoreTypeEnum.ebay:
            return await ImportService.import_to_ebay(
                connection, product, custom_title, custom_price, tags
            )
        else:
            raise Exception("Type de boutique non supporté.")