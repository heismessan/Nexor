from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import Base, engine
from app.routers.auth import router as auth_router
from app.routers.product import router as products_router
from app.routers.payments import router as payments_router
from app.services.seed import seed_products
from app.services.scheduler import start_scheduler

Base.metadata.create_all(bind=engine)
seed_products()

@asynccontextmanager
async def lifespan(app: FastAPI):
    start_scheduler()
    yield

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router,     prefix=settings.API_V1_PREFIX)
app.include_router(products_router, prefix=settings.API_V1_PREFIX)
app.include_router(payments_router, prefix=settings.API_V1_PREFIX)

@app.get("/")
def root():
    return {"message": f"{settings.APP_NAME} is running"}


from app.routers.imports import router as imports_router

app.include_router(imports_router, prefix=settings.API_V1_PREFIX)