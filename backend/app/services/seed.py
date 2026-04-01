from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import random
from app.models.product import Product, PlatformEnum, TrendEnum
from app.core.database import SessionLocal

def seed_products():
    db = SessionLocal()
    
    # Vérifier si déjà seedé
    if db.query(Product).count() > 0:
        db.close()
        return

    products = [
        # Amazon
        {"title": "Wireless Ear Buds Pro X3", "platform": PlatformEnum.amazon, "category": "Electronics", "price": 24.99, "currency": "USD", "sales_count": 4821, "rating": 4.5, "reviews_count": 1203, "score": 94.0, "margin_estimate": 42.0, "trend": TrendEnum.up, "trend_pct": 312.0},
        {"title": "Posture Corrector Belt", "platform": PlatformEnum.amazon, "category": "Health", "price": 19.99, "currency": "USD", "sales_count": 3201, "rating": 4.2, "reviews_count": 876, "score": 87.0, "margin_estimate": 55.0, "trend": TrendEnum.up, "trend_pct": 189.0},
        {"title": "LED Face Mask Beauty", "platform": PlatformEnum.amazon, "category": "Beauty", "price": 34.99, "currency": "USD", "sales_count": 2100, "rating": 4.3, "reviews_count": 654, "score": 81.0, "margin_estimate": 48.0, "trend": TrendEnum.up, "trend_pct": 144.0},
        {"title": "Portable Mini Projector", "platform": PlatformEnum.amazon, "category": "Electronics", "price": 89.99, "currency": "USD", "sales_count": 1876, "rating": 4.1, "reviews_count": 432, "score": 76.0, "margin_estimate": 35.0, "trend": TrendEnum.up, "trend_pct": 98.0},
        {"title": "Stanley Quencher 40oz", "platform": PlatformEnum.amazon, "category": "Kitchen", "price": 34.50, "currency": "USD", "sales_count": 9823, "rating": 4.8, "reviews_count": 3421, "score": 91.0, "margin_estimate": 38.0, "trend": TrendEnum.up, "trend_pct": 156.0},
        {"title": "Resistance Bands Set", "platform": PlatformEnum.amazon, "category": "Sports", "price": 14.99, "currency": "USD", "sales_count": 5432, "rating": 4.4, "reviews_count": 2103, "score": 78.0, "margin_estimate": 62.0, "trend": TrendEnum.stable, "trend_pct": -12.0},
        {"title": "LED Strip Lights 10m", "platform": PlatformEnum.amazon, "category": "Home", "price": 12.99, "currency": "USD", "sales_count": 7654, "rating": 4.3, "reviews_count": 1876, "score": 85.0, "margin_estimate": 58.0, "trend": TrendEnum.up, "trend_pct": 210.0},
        {"title": "Portable Blender USB", "platform": PlatformEnum.amazon, "category": "Kitchen", "price": 29.99, "currency": "USD", "sales_count": 3201, "rating": 4.2, "reviews_count": 987, "score": 72.0, "margin_estimate": 44.0, "trend": TrendEnum.up, "trend_pct": 67.0},

        # eBay
        {"title": "AirPods Pro 2nd Gen", "platform": PlatformEnum.ebay, "category": "Electronics", "price": 179.99, "currency": "USD", "sales_count": 2341, "rating": 4.7, "reviews_count": 543, "score": 88.0, "margin_estimate": 22.0, "trend": TrendEnum.up, "trend_pct": 34.0},
        {"title": "Stanley Quencher 40oz", "platform": PlatformEnum.ebay, "category": "Kitchen", "price": 28.99, "currency": "USD", "sales_count": 4532, "rating": 4.6, "reviews_count": 1234, "score": 89.0, "margin_estimate": 40.0, "trend": TrendEnum.up, "trend_pct": 156.0},
        {"title": "Smart Watch Fitness", "platform": PlatformEnum.ebay, "category": "Electronics", "price": 49.99, "currency": "USD", "sales_count": 2876, "rating": 4.1, "reviews_count": 765, "score": 71.0, "margin_estimate": 35.0, "trend": TrendEnum.up, "trend_pct": 44.0},
        {"title": "Beard Trimmer Pro", "platform": PlatformEnum.ebay, "category": "Grooming", "price": 22.99, "currency": "USD", "sales_count": 1234, "rating": 3.9, "reviews_count": 321, "score": 58.0, "margin_estimate": 40.0, "trend": TrendEnum.down, "trend_pct": -8.0},

        # Etsy
        {"title": "Gel Nail Kit Professional", "platform": PlatformEnum.etsy, "category": "Beauty", "price": 42.00, "currency": "USD", "sales_count": 1876, "rating": 4.9, "reviews_count": 654, "score": 82.0, "margin_estimate": 65.0, "trend": TrendEnum.up, "trend_pct": 89.0},
        {"title": "Stanley Quencher 40oz", "platform": PlatformEnum.etsy, "category": "Kitchen", "price": 42.00, "currency": "USD", "sales_count": 876, "rating": 4.7, "reviews_count": 234, "score": 70.0, "margin_estimate": 35.0, "trend": TrendEnum.up, "trend_pct": 156.0},
        {"title": "Personalized Jewelry Box", "platform": PlatformEnum.etsy, "category": "Jewelry", "price": 35.00, "currency": "USD", "sales_count": 2341, "rating": 4.9, "reviews_count": 876, "score": 79.0, "margin_estimate": 70.0, "trend": TrendEnum.stable, "trend_pct": 5.0},

        # AliExpress
        {"title": "Phone Case MagSafe", "platform": PlatformEnum.aliexpress, "category": "Electronics", "price": 4.99, "currency": "USD", "sales_count": 15432, "rating": 4.3, "reviews_count": 3421, "score": 68.0, "margin_estimate": 75.0, "trend": TrendEnum.up, "trend_pct": 45.0},
        {"title": "Car Phone Holder Magnetic", "platform": PlatformEnum.aliexpress, "category": "Automotive", "price": 6.99, "currency": "USD", "sales_count": 12876, "rating": 4.4, "reviews_count": 2876, "score": 73.0, "margin_estimate": 80.0, "trend": TrendEnum.up, "trend_pct": 78.0},
        {"title": "Compression Knee Sleeve", "platform": PlatformEnum.aliexpress, "category": "Sports", "price": 3.99, "currency": "USD", "sales_count": 8765, "rating": 4.2, "reviews_count": 1654, "score": 65.0, "margin_estimate": 72.0, "trend": TrendEnum.stable, "trend_pct": 2.0},
        {"title": "Wireless Charging Pad 15W", "platform": PlatformEnum.aliexpress, "category": "Electronics", "price": 8.99, "currency": "USD", "sales_count": 9876, "rating": 4.3, "reviews_count": 2103, "score": 74.0, "margin_estimate": 68.0, "trend": TrendEnum.up, "trend_pct": 92.0},
        {"title": "Bamboo Cutting Board Set", "platform": PlatformEnum.aliexpress, "category": "Kitchen", "price": 12.99, "currency": "USD", "sales_count": 6543, "rating": 4.5, "reviews_count": 1432, "score": 69.0, "margin_estimate": 60.0, "trend": TrendEnum.up, "trend_pct": 34.0},
    ]

    for p in products:
        product = Product(**p)
        db.add(product)

    db.commit()
    db.close()
    print(f"✓ {len(products)} produits seedés")

if __name__ == "__main__":
    seed_products()