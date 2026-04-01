from fastapi import APIRouter, Depends, HTTPException, Response, Request, Cookie
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.core.config import settings
from app.schemas.user import UserCreate, UserLogin, UserResponse, TokenResponse, GoogleCallbackRequest
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])

COOKIE_NAME = "nexor_access_token"
COOKIE_OPTS = {
    "httponly": True,
    "secure": False,  # False en dev HTTP
    "samesite": "lax",
    "max_age": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    "path": "/",
}

def set_auth_cookie(response: Response, token: str):
    response.set_cookie(key=COOKIE_NAME, value=token, **COOKIE_OPTS)

def clear_auth_cookie(response: Response):
    response.delete_cookie(key=COOKIE_NAME)

@router.post("/signup", response_model=TokenResponse)
def signup(data: UserCreate, response: Response, db: Session = Depends(get_db)):
    try:
        user = AuthService.create_user(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    tokens = AuthService.create_tokens(user)
    set_auth_cookie(response, tokens["access_token"])

    user_data = UserResponse.from_orm(user)
    user_data.access_status = AuthService.check_trial_status(user)

    return TokenResponse(access_token=tokens["access_token"], user=user_data)

@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, response: Response, db: Session = Depends(get_db)):
    user = AuthService.authenticate_user(db, data.email, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Compte désactivé.")
    # if not user.is_verified:
    #     raise HTTPException(status_code=403, detail="email_not_verified")

    tokens = AuthService.create_tokens(user)
    set_auth_cookie(response, tokens["access_token"])

    user_data = UserResponse.from_orm(user)
    user_data.access_status = AuthService.check_trial_status(user)

    return TokenResponse(access_token=tokens["access_token"], user=user_data)

@router.get("/me", response_model=UserResponse)
def me(
    request: Request,
    db: Session = Depends(get_db),
    token: Optional[str] = Cookie(default=None, alias=COOKIE_NAME),
):
    if not token:
        raise HTTPException(status_code=401, detail="Non authentifié.")
    user = AuthService.get_current_user(db, token)
    if not user:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré.")

    user_data = UserResponse.from_orm(user)
    user_data.access_status = AuthService.check_trial_status(user)
    return user_data

@router.post("/logout")
def logout(response: Response):
    clear_auth_cookie(response)
    return {"message": "Déconnecté avec succès."}

@router.get("/me", response_model=UserResponse)
def me(
    request: Request,
    db: Session = Depends(get_db),
    token: Optional[str] = Cookie(default=None, alias=COOKIE_NAME),
):
    if not token:
        raise HTTPException(status_code=401, detail="Non authentifié.")
    user = AuthService.get_current_user(db, token)
    if not user:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré.")
    return UserResponse.from_orm(user)

@router.post("/google/callback", response_model=TokenResponse)
async def google_callback(
    data: GoogleCallbackRequest,
    response: Response,
    request: Request,
    db: Session = Depends(get_db),
):
    redirect_uri = f"{settings.FRONTEND_URL}/fr/auth/google/callback"
    try:
        google_data = await AuthService.get_google_user(data.code, redirect_uri)
    except Exception:
        raise HTTPException(status_code=400, detail="Échec de l'authentification Google.")

    user = AuthService.get_or_create_google_user(db, google_data)
    tokens = AuthService.create_tokens(user)
    set_auth_cookie(response, tokens["access_token"])

    return TokenResponse(access_token=tokens["access_token"], user=UserResponse.from_orm(user))



from pydantic import BaseModel as PydanticBase

class UpdateProfileRequest(PydanticBase):
    name:  str
    email: str

class UpdatePasswordRequest(PydanticBase):
    current_password: str
    new_password:     str

@router.put("/me")
def update_profile(
    data: UpdateProfileRequest,
    request: Request,
    db: Session = Depends(get_db),
    token: Optional[str] = Cookie(default=None, alias=COOKIE_NAME),
):
    if not token:
        raise HTTPException(status_code=401, detail="Non authentifié.")
    user = AuthService.get_current_user(db, token)
    if not user:
        raise HTTPException(status_code=401, detail="Token invalide.")

    # Vérifier si email déjà pris par un autre user
    existing = AuthService.get_user_by_email(db, data.email)
    if existing and existing.id != user.id:
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé.")

    user.name  = data.name
    user.email = data.email
    db.commit()
    db.refresh(user)
    return UserResponse.from_orm(user)

@router.put("/password")
def update_password(
    data: UpdatePasswordRequest,
    db: Session = Depends(get_db),
    token: Optional[str] = Cookie(default=None, alias=COOKIE_NAME),
):
    if not token:
        raise HTTPException(status_code=401, detail="Non authentifié.")
    user = AuthService.get_current_user(db, token)
    if not user:
        raise HTTPException(status_code=401, detail="Token invalide.")

    if not user.password_hash:
        raise HTTPException(status_code=400, detail="Compte Google — pas de mot de passe à changer.")

    from app.core.security import verify_password, hash_password
    if not verify_password(data.current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="Mot de passe actuel incorrect.")

    if len(data.new_password) < 8:
        raise HTTPException(status_code=400, detail="8 caractères minimum.")

    user.password_hash = hash_password(data.new_password[:72])
    db.commit()
    return {"message": "Mot de passe mis à jour."}


from pydantic import BaseModel as PydanticBase

class ForgotPasswordRequest(PydanticBase):
    email: str

class ResetPasswordRequest(PydanticBase):
    token:        str
    new_password: str

class VerifyEmailRequest(PydanticBase):
    token: str

@router.post("/forgot-password")
def forgot_password(
    data: ForgotPasswordRequest,
    db: Session = Depends(get_db),
):
    AuthService.request_password_reset(db, data.email)
    return {"message": "Si cet email existe, un lien de réinitialisation a été envoyé."}

@router.post("/reset-password")
def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    if len(data.new_password) < 8:
        raise HTTPException(status_code=400, detail="8 caractères minimum.")
    success = AuthService.reset_password(db, data.token, data.new_password)
    if not success:
        raise HTTPException(status_code=400, detail="Token invalide ou expiré.")
    return {"message": "Mot de passe réinitialisé avec succès."}

@router.post("/verify-email")
def verify_email(
    data: VerifyEmailRequest,
    db: Session = Depends(get_db),
):
    success = AuthService.verify_email(db, data.token)
    if not success:
        raise HTTPException(status_code=400, detail="Token invalide.")
    return {"message": "Email vérifié avec succès."}



class ResendVerificationRequest(PydanticBase):
    email: str

@router.post("/resend-verification")
def resend_verification(
    data: ResendVerificationRequest,
    db: Session = Depends(get_db),
):
    user = AuthService.get_user_by_email(db, data.email)
    if not user:
        return {"message": "Si cet email existe, un email a été envoyé."}
    if user.is_verified:
        return {"message": "Email déjà vérifié."}

    import secrets
    token = secrets.token_urlsafe(32)
    user.verify_email_token = token
    db.commit()

    from app.services.email_service import send_verification_email
    send_verification_email(user.email, user.name, token)
    return {"message": "Email de vérification renvoyé."}