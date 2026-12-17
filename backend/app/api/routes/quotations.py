from fastapi import APIRouter, Depends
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
    requester_id: int | None = None
    client_id: int | None = None
    status: str | None = None

    model_config = {"from_attributes": True}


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