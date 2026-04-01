from sqlalchemy import Column, String, Boolean, DateTime, Enum, ForeignKey
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base

class SubscriptionStatusEnum(str, enum.Enum):
    active = "active"
    cancelled = "cancelled"
    expired = "expired"
    past_due = "past_due"
    trial = "trial"

class BillingCycleEnum(str, enum.Enum):
    monthly = "monthly"
    yearly = "yearly"

class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)

    # Lemon Squeezy
    ls_subscription_id = Column(String, unique=True, nullable=True)
    ls_customer_id     = Column(String, nullable=True)
    ls_variant_id      = Column(String, nullable=True)
    ls_order_id        = Column(String, nullable=True)

    # Plan
    plan           = Column(String, nullable=False)  # starter, pro
    billing_cycle  = Column(Enum(BillingCycleEnum), default=BillingCycleEnum.monthly)
    status         = Column(Enum(SubscriptionStatusEnum), default=SubscriptionStatusEnum.active)

    # Dates
    current_period_start = Column(DateTime, nullable=True)
    current_period_end   = Column(DateTime, nullable=True)
    cancelled_at         = Column(DateTime, nullable=True)
    renews_at            = Column(DateTime, nullable=True)

    # Remboursement
    refund_used    = Column(Boolean, default=False)
    first_paid_at  = Column(DateTime, nullable=True)

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())