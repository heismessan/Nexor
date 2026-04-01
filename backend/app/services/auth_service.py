from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
import httpx
import secrets

from app.models.user import User, PlanEnum
from app.schemas.user import UserCreate
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.core.config import settings
from app.services.email_service import (
    send_welcome_email,
    send_reset_password_email,
    send_verification_email,
)


class AuthService:

    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def create_user(db: Session, data: UserCreate) -> User:
        existing = AuthService.get_user_by_email(db, data.email)
        if existing:
            raise ValueError("Un compte existe déjà avec cet email.")

        verify_token = secrets.token_urlsafe(32)

        user = User(
            email=data.email,
            name=data.name,
            password_hash=hash_password(data.password[:72]),
            plan=PlanEnum.free,
            trial_ends_at=datetime.utcnow() + timedelta(days=settings.TRIAL_DAYS),
            trial_used=True,
            verify_email_token=verify_token,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        send_welcome_email(user.email, user.name)
        send_verification_email(user.email, user.name, verify_token)

        return user

    @staticmethod
    def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
        user = AuthService.get_user_by_email(db, email)
        if not user or not user.password_hash:
            return None
        if not verify_password(password, user.password_hash):
            return None
        return user

    @staticmethod
    def create_tokens(user: User) -> dict:
        access_token  = create_access_token({"sub": user.id})
        refresh_token = create_refresh_token({"sub": user.id})
        return {
            "access_token":  access_token,
            "refresh_token": refresh_token,
        }

    @staticmethod
    async def get_google_user(code: str, redirect_uri: str) -> dict:
        async with httpx.AsyncClient() as client:
            token_res = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "code":          code,
                    "client_id":     settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "redirect_uri":  redirect_uri,
                    "grant_type":    "authorization_code",
                },
            )
            token_data   = token_res.json()
            access_token = token_data.get("access_token")

            user_res = await client.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {access_token}"},
            )
            return user_res.json()

    @staticmethod
    def get_or_create_google_user(db: Session, google_data: dict) -> User:
        google_id = google_data.get("id")
        email     = google_data.get("email")
        name      = google_data.get("name", email)
        avatar    = google_data.get("picture")

        user = db.query(User).filter(User.google_id == google_id).first()
        if user:
            return user

        user = AuthService.get_user_by_email(db, email)
        if user:
            user.google_id = google_id
            user.avatar    = avatar
            db.commit()
            db.refresh(user)
            return user

        user = User(
            email=email,
            name=name,
            avatar=avatar,
            google_id=google_id,
            plan=PlanEnum.free,
            trial_ends_at=datetime.utcnow() + timedelta(days=settings.TRIAL_DAYS),
            trial_used=True,
            is_verified=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def get_current_user(db: Session, token: str) -> Optional[User]:
        payload = decode_token(token)
        if not payload or payload.get("type") != "access":
            return None
        user_id = payload.get("sub")
        if not user_id:
            return None
        return AuthService.get_user_by_id(db, user_id)

    @staticmethod
    def can_refund(user: User) -> bool:
        if user.refund_used:
            return False
        if not user.first_payment_at:
            return False
        deadline = user.first_payment_at + timedelta(hours=settings.REFUND_HOURS)
        return datetime.utcnow() < deadline

    @staticmethod
    def request_password_reset(db: Session, email: str) -> bool:
        user = AuthService.get_user_by_email(db, email)
        if not user:
            return True

        token = secrets.token_urlsafe(32)
        user.reset_password_token   = token
        user.reset_password_expires = datetime.utcnow() + timedelta(hours=1)
        db.commit()

        send_reset_password_email(user.email, user.name, token)
        return True

    @staticmethod
    def reset_password(db: Session, token: str, new_password: str) -> bool:
        user = db.query(User).filter(
            User.reset_password_token == token
        ).first()

        if not user:
            return False
        if not user.reset_password_expires:
            return False
        if datetime.utcnow() > user.reset_password_expires:
            return False

        user.password_hash          = hash_password(new_password[:72])
        user.reset_password_token   = None
        user.reset_password_expires = None
        db.commit()
        return True

    @staticmethod
    def verify_email(db: Session, token: str) -> bool:
        user = db.query(User).filter(
            User.verify_email_token == token
        ).first()
        if not user:
            return False
        user.is_verified        = True
        user.verify_email_token = None
        db.commit()
        return True

    @staticmethod
    def check_trial_status(user: User) -> str:
        """Retourne le statut d'accès de l'utilisateur"""
        # Plan payant → accès complet
        if user.plan in (PlanEnum.starter, PlanEnum.pro):
            return "active"
        # Trial actif
        if user.trial_ends_at and datetime.utcnow() < user.trial_ends_at:
            return "trial"
        # Trial expiré → plan gratuit limité
        return "free"