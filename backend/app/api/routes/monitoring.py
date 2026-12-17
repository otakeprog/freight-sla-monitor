from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.db.session import get_db
from app.models.operations import DeliverySla

router = APIRouter(prefix="/monitoring", tags=["monitoring"])


class DeliverySlaOut(BaseModel):
    id: int
    quotation_id: int | None = None
    monitoring_status: str | None = None
    delivered_flag: str | None = None

    model_config = {"from_attributes": True}


@router.get("/sla", response_model=list[DeliverySlaOut])
def list_monitoring_sla(
    _perm=Depends(require_permission("monitoring:read")),
    db: Session = Depends(get_db),
):
    return list(db.scalars(select(DeliverySla).order_by(DeliverySla.id.desc())).all())