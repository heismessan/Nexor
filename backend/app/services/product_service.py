from sqlalchemy.orm import Session
from sqlalchemy import func, desc, asc
from typing import Optional
from app.models.product import Product, PlatformEnum
from app.schemas.product import ProductFilters, ProductListResponse, KpiResponse
import math

class ProductService:

    @staticmethod
    def get_products(db: Session, filters: ProductFilters, plan: str) -> ProductListResponse:
        query = db.query(Product)

        # Filtres
        if filters.platform:
            query = query.filter(Product.platform == filters.platform)
        if filters.category:
            query = query.filter(Product.category == filters.category)
        if filters.min_price:
            query = query.filter(Product.price >= filters.min_price)
        if filters.max_price:
            query = query.filter(Product.price <= filters.max_price)
        if filters.min_score:
            query = query.filter(Product.score >= filters.min_score)
        if filters.search:
            query = query.filter(Product.title.ilike(f"%{filters.search}%"))

        # Tri
        sort_col = {
            "score":  Product.score,
            "sales":  Product.sales_count,
            "price":  Product.price,
            "rating": Product.rating,
        }.get(filters.sort_by or "score", Product.score)

        if filters.sort_order == "asc":
            query = query.order_by(asc(sort_col))
        else:
            query = query.order_by(desc(sort_col))

        # Limite plan gratuit
        if plan == "free":
            query = query.limit(50)

        total = query.count()
        pages = math.ceil(total / filters.per_page) if total > 0 else 1

        items = query.offset((filters.page - 1) * filters.per_page).limit(filters.per_page).all()

        return ProductListResponse(
            items=items,
            total=total,
            page=filters.page,
            per_page=filters.per_page,
            pages=pages,
        )

    @staticmethod
    def get_kpis(db: Session) -> KpiResponse:
        total = db.query(Product).count()
        avg_score   = db.query(func.avg(Product.score)).scalar()
        avg_price   = db.query(func.avg(Product.price)).scalar()
        avg_rating  = db.query(func.avg(Product.rating)).scalar()
        avg_margin  = db.query(func.avg(Product.margin_estimate)).scalar()

        return KpiResponse(
            total_products=total,
            avg_score=round(avg_score, 1) if avg_score else None,
            avg_price=round(avg_price, 2) if avg_price else None,
            avg_rating=round(avg_rating, 1) if avg_rating else None,
            avg_margin=round(avg_margin, 1) if avg_margin else None,
        )

    @staticmethod
    def get_top_opportunities(db: Session, limit: int = 20):
        return db.query(Product)\
            .filter(Product.score >= 70)\
            .order_by(desc(Product.score))\
            .limit(limit)\
            .all()