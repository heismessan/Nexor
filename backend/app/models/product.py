from sqlalchemy import Column, String, Float, Integer, DateTime, Enum
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base

class PlatformEnum(str, enum.Enum):
    amazon = "amazon"
    ebay = "ebay"
    etsy = "etsy"
    aliexpress = "aliexpress"
    shopify = "shopify"
    walmart = "walmart"
    cdiscount = "cdiscount"

class TrendEnum(str, enum.Enum):
    up = "up"
    down = "down"
    stable = "stable"

class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Infos de base
    title = Column(String, nullable=False, index=True)
    platform = Column(Enum(PlatformEnum), nullable=False, index=True)
    platform_id = Column(String, nullable=True)  # ID sur la plateforme source
    url = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    category = Column(String, nullable=True, index=True)
    
    # Prix
    price = Column(Float, nullable=True)
    currency = Column(String, default="USD")
    
    # Métriques
    sales_count = Column(Integer, default=0)
    rating = Column(Float, nullable=True)
    reviews_count = Column(Integer, default=0)
    score = Column(Float, nullable=True)  # Score opportunité 0-100
    margin_estimate = Column(Float, nullable=True)  # % marge estimée
    
    # Tendance
    trend = Column(Enum(TrendEnum), default=TrendEnum.stable)
    trend_pct = Column(Float, default=0)  # % variation
    
    # Scraping
    scraped_at = Column(DateTime, server_default=func.now())
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())