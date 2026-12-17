from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_permission
from app.db.session import get_db
from app.models.operations import DeliverySla, Quotation
from app.models.rbac import User

router = APIRouter(prefix="/monitoring", tags=["monitoring"])


class DeliverySlaOut(BaseModel):
    id: int
    quotation_id: int
    expedition_date: date | None = None
    expected_delivery_date: date | None = None
    actual_delivery_date: date | None = None
    exit_invoice_number: str | None = None
    cte_number: str | None = None
    billed_price: float | None = None
    billing_audit: str | None = None
    monitoring_status: str
    delivered_flag: str
    occurrence_code: str | None = None
    occurrence_detail: str | None = None

    model_config = {"from_attributes": True}


class DeliverySlaCreate(BaseModel):
    quotation_id: int
    expedition_date: date | None = None
    expected_delivery_date: date | None = None
    actual_delivery_date: date | None = None
    exit_invoice_number: str | None = None
    cte_number: str | None = None
    billed_price: float | None = None
    billing_audit: str | None = None
    monitoring_status: str = "EM_TRANSITO"
    delivered_flag: str = "NAO"
    occurrence_code: str | None = None
    occurrence_detail: str | None = None


class DeliverySlaUpdate(BaseModel):
    expedition_date: date | None = None
    expected_delivery_date: date | None = None
    actual_delivery_date: date | None = None
    exit_invoice_number: str | None = None
    cte_number: str | None = None
    billed_price: float | None = None
    billing_audit: str | None = None
    monitoring_status: str | None = None
    delivered_flag: str | None = None
    occurrence_code: str | None = None
    occurrence_detail: str | None = None


@router.get("/sla", response_model=list[DeliverySlaOut])
def list_monitoring_sla(
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("monitoring:read")),
    db: Session = Depends(get_db),
):
    return list(db.scalars(select(DeliverySla).order_by(DeliverySla.id.desc())).all())


@router.post("/sla", response_model=DeliverySlaOut, status_code=status.HTTP_201_CREATED)
def create_monitoring_sla(
    body: DeliverySlaCreate,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("monitoring:update")),
    db: Session = Depends(get_db),
):
    if db.get(Quotation, body.quotation_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cotação não encontrada",
        )

    existing = db.scalar(
        select(DeliverySla).where(DeliverySla.quotation_id == body.quotation_id)
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="SLA já cadastrado para esta cotação",
        )

    sla = DeliverySla(**body.model_dump())
    db.add(sla)
    db.commit()
    db.refresh(sla)
    return sla


@router.patch("/sla/{quotation_id}", response_model=DeliverySlaOut)
def update_monitoring_sla(
    quotation_id: int,
    body: DeliverySlaUpdate,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("monitoring:update")),
    db: Session = Depends(get_db),
):
    sla = db.scalar(select(DeliverySla).where(DeliverySla.quotation_id == quotation_id))
    if sla is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SLA não encontrado para esta cotação",
        )

    updates = body.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(sla, field, value)

    db.commit()
    db.refresh(sla)
    return sla