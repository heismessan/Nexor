from sqlalchemy.orm import Session
from datetime import datetime
from app.core.database import SessionLocal
from app.models.product import Product, PlatformEnum, TrendEnum
from app.services.scrapers.ebay_scraper import EbayScraper
from app.services.scrapers.etsy_scraper import EtsyScraper
from app.services.scoring import calculate_score, estimate_margin

SEARCH_KEYWORDS = [
    "wireless earbuds", "led lights", "posture corrector",
    "portable blender", "smart watch", "resistance bands",
    "phone accessories", "kitchen gadgets", "beauty tools",
    "fitness equipment",
]
# début
async def scrape_ebay(db: Session):
    print("🔄 Scraping eBay...")
    scraper = EbayScraper()

    # Test si l'API fonctionne
    token = await scraper.get_access_token()

    if not token:
        print("⚠️ eBay API non disponible — utilisation du fallback")
        _save_mock_products(db)
        return

    all_products = []
    for keyword in SEARCH_KEYWORDS[:5]:
        try:
            products = await scraper.search_trending_products(
                category=keyword, limit=20
            )
            all_products.extend(products)
        except Exception as e:
            print(f"⚠️ eBay scrape error for '{keyword}': {e}")

    saved = _save_products(db, all_products, PlatformEnum.ebay)
    print(f"✓ eBay: {saved} produits sauvegardés")


def _save_mock_products(db: Session):
    """Données mockées réalistes en attendant l'approbation des APIs"""
    from app.services.seed import seed_products
    seed_products()
    print("✓ Données mockées chargées")
 #fin
async def scrape_etsy(db: Session):
    print("🔄 Scraping Etsy...")
    scraper = EtsyScraper()
    all_products = []

    for keyword in SEARCH_KEYWORDS[:5]:
        try:
            products = await scraper.search_trending_products(
                keywords=keyword, limit=20
            )
            all_products.extend(products)
        except Exception as e:
            print(f"⚠️ Etsy scrape error for '{keyword}': {e}")

    saved = _save_products(db, all_products, PlatformEnum.etsy)
    print(f"✓ Etsy: {saved} produits sauvegardés")

def _save_products(db: Session, products: list, platform: PlatformEnum) -> int:
    saved = 0
    for p in products:
        try:
            # Calculer le score
            p["score"] = calculate_score(p)
            if not p.get("margin_estimate"):
                p["margin_estimate"] = estimate_margin(p.get("price", 0))

            # Vérifier si le produit existe déjà
            existing = db.query(Product).filter(
                Product.platform == platform,
                Product.platform_id == p.get("platform_id"),
            ).first()

            if existing:
                # Mettre à jour
                for key, value in p.items():
                    if hasattr(existing, key) and value is not None:
                        setattr(existing, key, value)
                existing.updated_at = datetime.utcnow()
            else:
                # Créer
                trend_map = {
                    "up": TrendEnum.up,
                    "down": TrendEnum.down,
                    "stable": TrendEnum.stable,
                }
                product = Product(
                    title=p["title"],
                    platform=platform,
                    platform_id=p.get("platform_id"),
                    url=p.get("url"),
                    image_url=p.get("image_url"),
                    category=p.get("category"),
                    price=p.get("price"),
                    currency=p.get("currency", "USD"),
                    sales_count=p.get("sales_count", 0),
                    rating=p.get("rating"),
                    reviews_count=p.get("reviews_count", 0),
                    score=p["score"],
                    margin_estimate=p.get("margin_estimate"),
                    trend=trend_map.get(p.get("trend", "stable"), TrendEnum.stable),
                    trend_pct=p.get("trend_pct", 0.0),
                )
                db.add(product)
                saved += 1

            db.commit()
        except Exception as e:
            db.rollback()
            print(f"⚠️ Save error: {e}")
            continue

    return saved

async def run_all_scrapers():
    db = SessionLocal()
    try:
        await scrape_ebay(db)
        await scrape_etsy(db)
    finally:
        db.close()
    print("✅ Scraping terminé")