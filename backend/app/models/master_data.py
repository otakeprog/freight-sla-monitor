from datetime import date
from sqlalchemy import Boolean, Date, Float, Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Carrier(Base):
    __tablename__ = "carriers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    default_emails: Mapped[str | None] = mapped_column(Text, nullable=True)
    sector_contacts: Mapped[dict | list | None] = mapped_column(JSONB, nullable=True)
    tracking_url: Mapped[str | None] = mapped_column(String(255), nullable=True)
    portal_login: Mapped[str | None] = mapped_column(String(120), nullable=True)
    portal_hint: Mapped[str | None] = mapped_column(String(255), nullable=True)
    integration_config: Mapped[dict | None] = mapped_column(JSONB, nullable=True)


class Requester(Base):
    __tablename__ = "requesters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(140), nullable=False)
    email: Mapped[str | None] = mapped_column(String(160), nullable=True)
    sector: Mapped[str | None] = mapped_column(String(80), nullable=True)
    sector_category: Mapped[str | None] = mapped_column(String(80), nullable=True)
    role_title: Mapped[str | None] = mapped_column(String(80), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class Client(Base):
    __tablename__ = "clients"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    cnpj: Mapped[str] = mapped_column(String(18), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    cep: Mapped[str | None] = mapped_column(String(10), nullable=True)
    street: Mapped[str | None] = mapped_column(String(200), nullable=True)
    number: Mapped[str | None] = mapped_column(String(30), nullable=True)
    neighborhood: Mapped[str | None] = mapped_column(String(120), nullable=True)
    city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    uf: Mapped[str | None] = mapped_column(String(2), nullable=True)
    receiving_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_rosa: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    rosa_problem: Mapped[str | None] = mapped_column(Text, nullable=True)
    rosa_solution: Mapped[str | None] = mapped_column(Text, nullable=True)

    quotations: Mapped[list["Quotation"]] = relationship(back_populates="client")


class Packaging(Base):
    __tablename__ = "packaging"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(140), nullable=False)
    length_cm: Mapped[float | None] = mapped_column(Float, nullable=True)
    width_cm: Mapped[float | None] = mapped_column(Float, nullable=True)
    height_cm: Mapped[float | None] = mapped_column(Float, nullable=True)
    tare_weight_kg: Mapped[float | None] = mapped_column(Float, nullable=True)
    supplier: Mapped[str | None] = mapped_column(String(140), nullable=True)
    is_valid: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class Holiday(Base):
    __tablename__ = "holidays"
    __table_args__ = (
        UniqueConstraint("date", "scope", "uf", "city", "name", name="uq_holiday_scope_date_name"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(140), nullable=False)
    scope: Mapped[str] = mapped_column(String(20), nullable=False)
    uf: Mapped[str | None] = mapped_column(String(2), nullable=True)
    city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    source: Mapped[str] = mapped_column(String(30), default="MANUAL", nullable=False)