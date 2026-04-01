from fastapi import APIRouter, Depends, HTTPException, Request, Cookie
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel

from app.core.database import get_db
from app.core.config import settings
from app.services.auth_service import AuthService
from app.services.payment_service import PaymentService

router = APIRouter(prefix="/payments", tags=["payments"])

COOKIE_NAME = "nexor_access_token"

def get_current_user(
    db: Session = Depends(get_db),
    token: Optional[str] = Cookie(default=None, alias=COOKIE_NAME),
):
    if not token:
        raise HTTPException(status_code=401, detail="Non authentifié.")
    user = AuthService.get_current_user(db, token)
    if not user:
        raise HTTPException(status_code=401, detail="Token invalide.")
    return user

class CheckoutRequest(BaseModel):
    variant_id:    str
    redirect_url:  str = "http://localhost:3000/fr/dashboard"

@router.post("/checkout")
async def create_checkout(
    data: CheckoutRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    url = await PaymentService.create_checkout(
        user=user,
        variant_id=data.variant_id,
        redirect_url=data.redirect_url,
    )
    if not url:
        raise HTTPException(status_code=500, detail="Impossible de créer le checkout.")
    return {"checkout_url": url}

@router.post("/webhook")
async def webhook(request: Request, db: Session = Depends(get_db)):
    payload   = await request.body()
    signature = request.headers.get("X-Signature", "")

    if not PaymentService.verify_webhook(payload, signature):
        raise HTTPException(status_code=400, detail="Signature invalide.")

    import json
    event      = request.headers.get("X-Event-Name", "")
    event_data = json.loads(payload)

    print(f"📦 Webhook reçu: {event}")

    if event == "subscription_created":
        PaymentService.handle_subscription_created(db, event_data)
    elif event in ("subscription_cancelled", "subscription_expired"):
        PaymentService.handle_subscription_cancelled(db, event_data)

    return {"received": True}

@router.get("/refund/check")
def check_refund(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    eligible, message = PaymentService.can_refund(db, user.id)
    return {"eligible": eligible, "message": message}

@router.get("/variants")
def get_variants():
    """Retourne les IDs des variantes pour le frontend"""
    return {
        "starter": {
            "monthly": settings.LEMONSQUEEZY_VARIANT_STARTER_MONTHLY,
            "yearly":  settings.LEMONSQUEEZY_VARIANT_STARTER_YEARLY,
        },
        "pro": {
            "monthly": settings.LEMONSQUEEZY_VARIANT_PRO_MONTHLY,
            "yearly":  settings.LEMONSQUEEZY_VARIANT_PRO_YEARLY,
        },
    }