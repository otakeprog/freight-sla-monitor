from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_permission
from app.db.session import get_db
from app.models.master_data import Client
from app.models.operations import Quotation
from app.models.rbac import Role, User
from app.models.operations import Quotation, QuotationVolume
from app.models.master_data import Carrier, Client
from app.models.operations import Quotation, QuotationProposal, QuotationVolume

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
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:read")),
    db: Session = Depends(get_db),
):
    stmt = select(Quotation).order_by(Quotation.id.desc())
    return list(db.scalars(stmt).all())


@router.post("", response_model=QuotationOut, status_code=status.HTTP_201_CREATED)
def create_quotation(
    body: QuotationCreate,
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:create")),
    db: Session = Depends(get_db),
):
    if db.get(Client, body.client_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cliente não encontrado",
        )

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

class QuotationUpdate(BaseModel):
    carrier_note: str | None = None
    renegotiation_price: float | None = None
    winner_carrier_id: int | None = None
    delivery_business_days: int | None = None


@router.get("/{quotation_id}", response_model=QuotationOut)
def get_quotation(
    quotation_id: int,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:read")),
    db: Session = Depends(get_db),
):
    quotation = db.get(Quotation, quotation_id)
    if quotation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cotação não encontrada",
        )
    return quotation


@router.patch("/{quotation_id}", response_model=QuotationOut)
def update_quotation(
    quotation_id: int,
    body: QuotationUpdate,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:update")),
    db: Session = Depends(get_db),
):
    quotation = db.get(Quotation, quotation_id)
    if quotation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cotação não encontrada",
        )

    updates = body.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(quotation, field, value)

    db.commit()
    db.refresh(quotation)
    return quotation

class QuotationVolumeOut(BaseModel):
    id: int
    quotation_id: int
    sequence: int
    length_cm: float | None = None
    width_cm: float | None = None
    height_cm: float | None = None
    weight_kg: float | None = None

    model_config = {"from_attributes": True}


class QuotationVolumeCreate(BaseModel):
    sequence: int
    length_cm: float | None = None
    width_cm: float | None = None
    height_cm: float | None = None
    weight_kg: float | None = None


@router.get("/{quotation_id}/volumes", response_model=list[QuotationVolumeOut])
def list_quotation_volumes(
    quotation_id: int,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:read")),
    db: Session = Depends(get_db),
):
    if db.get(Quotation, quotation_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cotação não encontrada",
        )
    stmt = (
        select(QuotationVolume)
        .where(QuotationVolume.quotation_id == quotation_id)
        .order_by(QuotationVolume.sequence.asc(), QuotationVolume.id.asc())
    )
    return list(db.scalars(stmt).all())


@router.post(
    "/{quotation_id}/volumes",
    response_model=QuotationVolumeOut,
    status_code=status.HTTP_201_CREATED,
)
def create_quotation_volume(
    quotation_id: int,
    body: QuotationVolumeCreate,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:create")),
    db: Session = Depends(get_db),
):
    if db.get(Quotation, quotation_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cotação não encontrada",
        )

    volume = QuotationVolume(
        quotation_id=quotation_id,
        sequence=body.sequence,
        length_cm=body.length_cm,
        width_cm=body.width_cm,
        height_cm=body.height_cm,
        weight_kg=body.weight_kg,
    )
    db.add(volume)
    db.commit()
    db.refresh(volume)
    return volume

class QuotationProposalOut(BaseModel):
    id: int
    quotation_id: int
    carrier_id: int
    quoted_price: float | None = None
    quoted_days: int | None = None
    notes: str | None = None

    model_config = {"from_attributes": True}


class QuotationProposalCreate(BaseModel):
    carrier_id: int
    quoted_price: float | None = None
    quoted_days: int | None = None
    notes: str | None = None


@router.get("/{quotation_id}/proposals", response_model=list[QuotationProposalOut])
def list_quotation_proposals(
    quotation_id: int,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:read")),
    db: Session = Depends(get_db),
):
    if db.get(Quotation, quotation_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cotação não encontrada",
        )
    stmt = (
        select(QuotationProposal)
        .where(QuotationProposal.quotation_id == quotation_id)
        .order_by(QuotationProposal.id.asc())
    )
    return list(db.scalars(stmt).all())


@router.post(
    "/{quotation_id}/proposals",
    response_model=QuotationProposalOut,
    status_code=status.HTTP_201_CREATED,
)
def create_quotation_proposal(
    quotation_id: int,
    body: QuotationProposalCreate,
    _current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_permission("quotations:create")),
    db: Session = Depends(get_db),
):
    if db.get(Quotation, quotation_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cotação não encontrada",
        )
    if db.get(Carrier, body.carrier_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transportadora não encontrada",
        )

    proposal = QuotationProposal(
        quotation_id=quotation_id,
        carrier_id=body.carrier_id,
        quoted_price=body.quoted_price,
        quoted_days=body.quoted_days,
        notes=body.notes,
    )
    db.add(proposal)
    db.commit()
    db.refresh(proposal)
    return proposal