from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.product import PlatformEnum, TrendEnum

class ProductResponse(BaseModel):
    id: str
    title: str
    platform: PlatformEnum
    url: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    currency: str = "USD"
    sales_count: int = 0
    rating: Optional[float] = None
    reviews_count: int = 0
    score: Optional[float] = None
    margin_estimate: Optional[float] = None
    trend: TrendEnum = TrendEnum.stable
    trend_pct: float = 0
    scraped_at: datetime

    class Config:
        from_attributes = True

class ProductFilters(BaseModel):
    platform: Optional[PlatformEnum] = None
    category: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    min_score: Optional[float] = None
    search: Optional[str] = None
    sort_by: Optional[str] = "score"  # score, sales, price, rating
    sort_order: Optional[str] = "desc"
    page: int = 1
    per_page: int = 20

class ProductListResponse(BaseModel):
    items: List[ProductResponse]
    total: int
    page: int
    per_page: int
    pages: int

class KpiResponse(BaseModel):
    total_products: int
    avg_score: Optional[float]
    avg_price: Optional[float]
    avg_rating: Optional[float]
    avg_margin: Optional[float]