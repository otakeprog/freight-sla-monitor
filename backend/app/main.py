from fastapi import FastAPI

from app.api.routes.auth import router as auth_router
from app.api.routes.master_data import router as master_data_router
from app.api.routes.monitoring import router as monitoring_router
from app.api.routes.quotations import router as quotations_router
from app.core.config import settings

app = FastAPI(title=settings.app_name)

app.include_router(auth_router)
app.include_router(master_data_router)
app.include_router(quotations_router)
app.include_router(monitoring_router)


@app.get("/health")
def health_check():
    return {"status": "ok", "env": settings.app_env}