from fastapi import APIRouter, Depends, HTTPException, Cookie, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.services.auth_service import AuthService
from app.services.product_service import ProductService
from app.schemas.product import ProductFilters, ProductListResponse, KpiResponse
from app.models.product import PlatformEnum

router = APIRouter(prefix="/products", tags=["products"])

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

@router.get("/kpis", response_model=KpiResponse)
def get_kpis(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    return ProductService.get_kpis(db)

@router.get("/", response_model=ProductListResponse)
def get_products(
    platform: Optional[PlatformEnum] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_score: Optional[float] = None,
    search: Optional[str] = None,
    sort_by: str = "score",
    sort_order: str = "desc",
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    filters = ProductFilters(
        platform=platform,
        category=category,
        min_price=min_price,
        max_price=max_price,
        min_score=min_score,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        per_page=per_page,
    )
    return ProductService.get_products(db, filters, user.plan)

@router.get("/opportunities")
def get_opportunities(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    from datetime import datetime
    # Autoriser pendant le trial
    trial_active = user.trial_ends_at and datetime.utcnow() < user.trial_ends_at
    
    if user.plan == "free" and not trial_active:
        raise HTTPException(
            status_code=403,
            detail="Top Opportunités disponible sur les plans Starter et Pro."
        )
    return ProductService.get_top_opportunities(db)

from app.services.scraping_service import run_all_scrapers
import asyncio

@router.post("/scrape")
async def trigger_scrape(user=Depends(get_current_user)):
    if user.plan != "pro":
        raise HTTPException(status_code=403, detail="Réservé aux admins.")
    asyncio.create_task(run_all_scrapers())
    return {"message": "Scraping lancé en arrière-plan."}



@router.post("/scrape/test")
async def test_scrape(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.services.scraping_service import scrape_ebay, scrape_etsy
    import asyncio
    await scrape_ebay(db)
    await scrape_etsy(db)
    return {"message": "Scraping de test terminé — vérifie les logs."}