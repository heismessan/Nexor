from fastapi import APIRouter, Depends, HTTPException, Cookie
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel

from app.core.database import get_db
from app.services.auth_service import AuthService
from app.services.import_service import ImportService
from app.models.store_connection import StoreConnection, StoreTypeEnum
from app.models.product import Product

router = APIRouter(prefix="/imports", tags=["imports"])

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

def require_pro(user=Depends(get_current_user)):
    if user.plan not in ("starter", "pro"):
        raise HTTPException(
            status_code=403,
            detail="One-click Import disponible sur les plans Starter et Pro."
        )
    return user

# ── Store connections ────────────────────────────────────────────────────────

class ConnectStoreRequest(BaseModel):
    store_type:   str
    access_token: str
    shop_domain:  Optional[str] = None
    store_name:   Optional[str] = None

@router.get("/stores")
def get_stores(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    stores = db.query(StoreConnection).filter(
        StoreConnection.user_id   == user.id,
        StoreConnection.is_active == True,
    ).all()
    return [{
        "id":         s.id,
        "store_type": s.store_type,
        "store_name": s.store_name,
        "shop_domain":s.shop_domain,
        "created_at": s.created_at,
    } for s in stores]

@router.post("/stores")
def connect_store(
    data: ConnectStoreRequest,
    db: Session = Depends(get_db),
    user=Depends(require_pro),
):
    # Vérifier si déjà connecté
    existing = db.query(StoreConnection).filter(
        StoreConnection.user_id    == user.id,
        StoreConnection.store_type == data.store_type,
        StoreConnection.is_active  == True,
    ).first()

    if existing:
        # Mettre à jour
        existing.access_token = data.access_token
        existing.shop_domain  = data.shop_domain
        existing.store_name   = data.store_name
        db.commit()
        return {"message": "Boutique mise à jour.", "id": existing.id}

    connection = StoreConnection(
        user_id      = user.id,
        store_type   = data.store_type,
        access_token = data.access_token,
        shop_domain  = data.shop_domain,
        store_name   = data.store_name or data.store_type.capitalize(),
    )
    db.add(connection)
    db.commit()
    db.refresh(connection)
    return {"message": "Boutique connectée.", "id": connection.id}

@router.delete("/stores/{store_id}")
def disconnect_store(
    store_id: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    store = db.query(StoreConnection).filter(
        StoreConnection.id      == store_id,
        StoreConnection.user_id == user.id,
    ).first()
    if not store:
        raise HTTPException(status_code=404, detail="Boutique introuvable.")
    store.is_active = False
    db.commit()
    return {"message": "Boutique déconnectée.", "id": store_id}



# ── Import ───────────────────────────────────────────────────────────────────

class ImportRequest(BaseModel):
    product_id:          str
    store_connection_id: str
    custom_title:        str
    custom_price:        float
    tags:                str = ""

@router.post("/product")
async def import_product(
    data: ImportRequest,
    db: Session = Depends(get_db),
    user=Depends(require_pro),
):
    try:
        result = await ImportService.import_product(
            db           = db,
            user_id      = user.id,
            product_id   = data.product_id,
            store_connection_id = data.store_connection_id,
            custom_title = data.custom_title,
            custom_price = data.custom_price,
            tags         = data.tags,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/product/{product_id}")
def get_product_detail(
    product_id: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produit introuvable.")
    return {
        "id":              product.id,
        "title":           product.title,
        "platform":        product.platform,
        "url":             product.url,
        "image_url":       product.image_url,
        "category":        product.category,
        "price":           product.price,
        "currency":        product.currency,
        "sales_count":     product.sales_count,
        "rating":          product.rating,
        "reviews_count":   product.reviews_count,
        "score":           product.score,
        "margin_estimate": product.margin_estimate,
        "trend":           product.trend,
        "trend_pct":       product.trend_pct,
        "scraped_at":      product.scraped_at,
    }