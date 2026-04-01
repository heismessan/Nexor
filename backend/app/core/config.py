from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # App
    APP_NAME: str = "Nexor API"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str = "sqlite:///./nexor.db"

    # JWT
    SECRET_KEY: str = "change-this-secret-key-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # Google OAuth
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None

    # CORS
    FRONTEND_URL: str = "http://localhost:3000"

    # Trial & Refund
    TRIAL_DAYS: int = 7
    REFUND_HOURS: int = 72

    # eBay
    EBAY_CLIENT_ID: Optional[str] = None
    EBAY_CLIENT_SECRET: Optional[str] = None
    EBAY_SANDBOX: bool = False

    # Etsy
    ETSY_API_KEY: Optional[str] = None

    # Google Trends
    GOOGLE_TRENDS_ENABLED: bool = True

    # Lemon Squeezy
    LEMONSQUEEZY_API_KEY: Optional[str] = None
    LEMONSQUEEZY_STORE_ID: Optional[str] = None
    LEMONSQUEEZY_VARIANT_STARTER_MONTHLY: Optional[str] = None
    LEMONSQUEEZY_VARIANT_STARTER_YEARLY: Optional[str] = None
    LEMONSQUEEZY_VARIANT_PRO_MONTHLY: Optional[str] = None
    LEMONSQUEEZY_VARIANT_PRO_YEARLY: Optional[str] = None
    LEMONSQUEEZY_WEBHOOK_SECRET: Optional[str] = None

    # Brevo (email)
    BREVO_API_KEY: Optional[str] = None
    BREVO_SENDER_EMAIL: str = "noreply@nexor.com"
    BREVO_SENDER_NAME: str = "Nexor"
    FRONTEND_URL: str = "http://localhost:3000" 

    class Config:
        env_file = ".env"

settings = Settings()
# http://localhost:3000/fr/dashboard
# http://localhost:8000/docs#/
