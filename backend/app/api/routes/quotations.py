from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_permission
from app.db.session import get_db
from app.models.operations import Quotation
from app.models.rbac import Role, User

router = APIRouter(prefix="/quotations", tags=["quotations"])


class QuotationOut(BaseModel):
    id: int
    code: str
    request_date: date
    requester_id: int | None = None
    client_id: int | None = None
    payment_mode: str

    model_config = {"from_attributes": True}


class QuotationCreate(BaseModel):
    code: str
    client_id: int
    requester_id: int | None = None
    request_date: date | None = None
    payment_mode: str = "CIF"


@router.get("", response_model=list[QuotationOut])
def list_quotations(
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:read")),
    db: Session = Depends(get_db),
):
    stmt = select(Quotation).order_by(Quotation.id.desc())
    role = db.get(Role, current_user.role_id)
    if role and role.code == "VENDEDOR":
        if current_user.requester_id is None:
            return []
        stmt = stmt.where(Quotation.requester_id == current_user.requester_id)
    return list(db.scalars(stmt).all())


@router.post("", response_model=QuotationOut, status_code=status.HTTP_201_CREATED)
def create_quotation(
    body: QuotationCreate,
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:create")),
    db: Session = Depends(get_db),
):
    role = db.get(Role, current_user.role_id)
    effective_requester_id = body.requester_id

    if role and role.code == "VENDEDOR":
        if current_user.requester_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Vendedor sem requester_id associado",
            )
        effective_requester_id = current_user.requester_id
    elif effective_requester_id is None:
        effective_requester_id = current_user.requester_id

    quotation = Quotation(
        code=body.code,
        request_date=body.request_date or date.today(),
        client_id=body.client_id,
        requester_id=effective_requester_id,
        created_by_user_id=current_user.id,
        payment_mode=body.payment_mode,
    )
    db.add(quotation)
    db.commit()
    db.refresh(quotation)
    return quotation