from sqlalchemy import Column, String, Boolean, DateTime, Enum
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base

class PlanEnum(str, enum.Enum):
    free = "free"
    starter = "starter"
    pro = "pro"

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=True)  # Null si Google OAuth
    avatar = Column(String, nullable=True)

    # Plan
    plan = Column(Enum(PlanEnum), default=PlanEnum.free, nullable=False)

    # Trial
    trial_ends_at = Column(DateTime, nullable=True)
    trial_used = Column(Boolean, default=False)

    # Remboursement
    first_payment_at = Column(DateTime, nullable=True)
    refund_used = Column(Boolean, default=False)

    # Google OAuth
    google_id = Column(String, nullable=True, unique=True)

    # Statut
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    reset_password_token    = Column(String, nullable=True)
    reset_password_expires  = Column(DateTime, nullable=True)
    verify_email_token      = Column(String, nullable=True)