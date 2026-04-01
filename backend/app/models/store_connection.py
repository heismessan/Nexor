from sqlalchemy import Column, String, Boolean, DateTime, Enum, ForeignKey
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base

class StoreTypeEnum(str, enum.Enum):
    shopify = "shopify"
    etsy    = "etsy"
    ebay    = "ebay"

class StoreConnection(Base):
    __tablename__ = "store_connections"

    id      = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)

    store_type   = Column(Enum(StoreTypeEnum), nullable=False)
    store_name   = Column(String, nullable=True)
    access_token = Column(String, nullable=False)
    shop_domain  = Column(String, nullable=True)  # Pour Shopify: monshop.myshopify.com
    is_active    = Column(Boolean, default=True)

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())