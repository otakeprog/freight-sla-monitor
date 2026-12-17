from datetime import date
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.db.session import get_db
from app.models.master_data import Client, Holiday

router = APIRouter(tags=["master-data"])


class ClientOut(BaseModel):
    id: int
    name: str
    document: str | None = None
    is_pink_cnpj: bool = False

    model_config = {"from_attributes": True}


class HolidayOut(BaseModel):
    id: int
    holiday_date: date
    name: str

    model_config = {"from_attributes": True}


@router.get("/clients", response_model=list[ClientOut])
def list_clients(
    _user=Depends(require_permission("clients:read")),
    db: Session = Depends(get_db),
):
    return list(db.scalars(select(Client).order_by(Client.id)).all())


@router.get("/holidays", response_model=list[HolidayOut])
def list_holidays(
    _user=Depends(require_permission("holidays:read")),
    db: Session = Depends(get_db),
):
    return list(db.scalars(select(Holiday).order_by(Holiday.holiday_date)).all())