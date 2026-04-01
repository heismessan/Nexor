import httpx
import hashlib
import hmac
import json
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional
from app.core.config import settings
from app.models.user import User, PlanEnum
from app.models.subscription import Subscription, SubscriptionStatusEnum, BillingCycleEnum

LEMONSQUEEZY_API_URL = "https://api.lemonsqueezy.com/v1"

VARIANT_TO_PLAN = {}

def get_variant_map():
    return {
        settings.LEMONSQUEEZY_VARIANT_STARTER_MONTHLY: ("starter", "monthly"),
        settings.LEMONSQUEEZY_VARIANT_STARTER_YEARLY:  ("starter", "yearly"),
        settings.LEMONSQUEEZY_VARIANT_PRO_MONTHLY:     ("pro",     "monthly"),
        settings.LEMONSQUEEZY_VARIANT_PRO_YEARLY:      ("pro",     "yearly"),
    }

class PaymentService:

    @staticmethod
    def get_headers() -> dict:
        return {
            "Authorization": f"Bearer {settings.LEMONSQUEEZY_API_KEY}",
            "Accept":        "application/vnd.api+json",
            "Content-Type":  "application/vnd.api+json",
        }

    @staticmethod
    async def create_checkout(
        user: User,
        variant_id: str,
        redirect_url: str,
    ) -> Optional[str]:
        """Crée un checkout Lemon Squeezy et retourne l'URL de paiement"""
        async with httpx.AsyncClient() as client:
            res = await client.post(
                f"{LEMONSQUEEZY_API_URL}/checkouts",
                headers=PaymentService.get_headers(),
                json={
                    "data": {
                        "type": "checkouts",
                        "attributes": {
                            "checkout_data": {
                                "email":      user.email,
                                "name":       user.name,
                                "custom": {
                                    "user_id": user.id,
                                },
                            },
                            "checkout_options": {
                                "embed":              False,
                                "media":              False,
                                "logo":               True,
                                "button_color":       "#F97316",
                            },
                            "product_options": {
                                "redirect_url":       redirect_url,
                                "receipt_button_text": "Accéder au dashboard",
                                "receipt_link_url":   redirect_url,
                            },
                            "expires_at": None,
                        },
                        "relationships": {
                            "store": {
                                "data": {
                                    "type": "stores",
                                    "id":   str(settings.LEMONSQUEEZY_STORE_ID),
                                }
                            },
                            "variant": {
                                "data": {
                                    "type": "variants",
                                    "id":   str(variant_id),
                                }
                            },
                        },
                    }
                },
            )

            if res.status_code not in (200, 201):
                print(f"❌ Checkout error: {res.status_code} — {res.text[:300]}")
                return None

            data = res.json()
            return data["data"]["attributes"]["url"]

    @staticmethod
    def verify_webhook(payload: bytes, signature: str) -> bool:
        """Vérifie la signature du webhook Lemon Squeezy"""
        if not settings.LEMONSQUEEZY_WEBHOOK_SECRET:
            return False
        expected = hmac.new(
            settings.LEMONSQUEEZY_WEBHOOK_SECRET.encode(),
            payload,
            hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, signature)

    @staticmethod
    def handle_subscription_created(db: Session, event_data: dict):
        """Traite la création d'un abonnement"""
        attrs      = event_data["data"]["attributes"]
        meta       = event_data.get("meta", {}).get("custom_data", {})
        user_id    = meta.get("user_id")
        variant_id = str(attrs.get("variant_id"))

        if not user_id:
            print("⚠️ Webhook: user_id manquant")
            return

        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            print(f"⚠️ Webhook: user {user_id} introuvable")
            return

        variant_map = get_variant_map()
        plan_info = variant_map.get(variant_id)
        if not plan_info:
            print(f"⚠️ Webhook: variant {variant_id} inconnu")
            return

        plan_name, billing = plan_info

        # Créer l'abonnement
        sub = Subscription(
            user_id            = user_id,
            ls_subscription_id = str(attrs.get("id", "")),
            ls_customer_id     = str(attrs.get("customer_id", "")),
            ls_variant_id      = variant_id,
            plan               = plan_name,
            billing_cycle      = BillingCycleEnum.yearly if billing == "yearly" else BillingCycleEnum.monthly,
            status             = SubscriptionStatusEnum.active,
            first_paid_at      = datetime.utcnow(),
            renews_at          = datetime.fromisoformat(attrs["renews_at"].replace("Z", "+00:00")) if attrs.get("renews_at") else None,
        )
        db.add(sub)

        # Mettre à jour le plan de l'utilisateur
        user.plan           = PlanEnum.starter if plan_name == "starter" else PlanEnum.pro
        user.first_payment_at = datetime.utcnow()

        db.commit()
        print(f"✓ Abonnement {plan_name} créé pour {user.email}")

    @staticmethod
    def handle_subscription_cancelled(db: Session, event_data: dict):
        """Traite l'annulation d'un abonnement"""
        attrs = event_data["data"]["attributes"]
        ls_id = str(event_data["data"]["id"])

        sub = db.query(Subscription).filter(
            Subscription.ls_subscription_id == ls_id
        ).first()

        if not sub:
            return

        sub.status       = SubscriptionStatusEnum.cancelled
        sub.cancelled_at = datetime.utcnow()

        # Rétrograder l'utilisateur au plan gratuit
        user = db.query(User).filter(User.id == sub.user_id).first()
        if user:
            user.plan = PlanEnum.free

        db.commit()
        print(f"✓ Abonnement annulé pour user {sub.user_id}")

    @staticmethod
    def can_refund(db: Session, user_id: str) -> tuple[bool, str]:
        """Vérifie si l'utilisateur peut être remboursé"""
        from datetime import timedelta
        sub = db.query(Subscription).filter(
            Subscription.user_id == user_id,
            Subscription.status  == SubscriptionStatusEnum.active,
        ).first()

        if not sub:
            return False, "Aucun abonnement actif trouvé."

        if sub.refund_used:
            return False, "Remboursement déjà utilisé."

        if not sub.first_paid_at:
            return False, "Date de paiement introuvable."

        deadline = sub.first_paid_at + timedelta(hours=settings.REFUND_HOURS)
        if datetime.utcnow() > deadline:
            return False, f"Délai de remboursement dépassé (72h après le premier paiement)."

        return True, "Remboursement éligible."