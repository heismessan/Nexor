from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from app.models.user import PlanEnum

class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    plan: PlanEnum
    avatar: Optional[str] = None
    trial_ends_at: Optional[datetime] = None
    is_verified: bool
    created_at: datetime
    access_status: Optional[str] = None  # trial, active, free

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class GoogleCallbackRequest(BaseModel):
    code: str