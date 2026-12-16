from datetime import date, datetime
from sqlalchemy import Date, DateTime, Float, ForeignKey, Integer, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Quotation(Base):
    __tablename__ = "quotations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    request_date: Mapped[date] = mapped_column(Date, nullable=False)
    requester_id: Mapped[int | None] = mapped_column(
        ForeignKey("requesters.id", ondelete="SET NULL"), nullable=True
    )
    created_by_user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    payment_mode: Mapped[str] = mapped_column(String(10), nullable=False)
    sender_cnpj: Mapped[str | None] = mapped_column(String(18), nullable=True)
    recipient_cnpj: Mapped[str | None] = mapped_column(String(18), nullable=True)
    client_id: Mapped[int | None] = mapped_column(
        ForeignKey("clients.id", ondelete="SET NULL"), nullable=True
    )
    origin_city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    origin_uf: Mapped[str | None] = mapped_column(String(2), nullable=True)
    destination_city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    destination_uf: Mapped[str | None] = mapped_column(String(2), nullable=True)
    preference: Mapped[str | None] = mapped_column(String(30), nullable=True)
    modal: Mapped[str | None] = mapped_column(String(30), nullable=True)
    invoice_value: Mapped[float | None] = mapped_column(Numeric(14, 2), nullable=True)
    cargo_content: Mapped[str | None] = mapped_column(Text, nullable=True)
    packaging_id: Mapped[int | None] = mapped_column(
        ForeignKey("packaging.id", ondelete="SET NULL"), nullable=True
    )
    carrier_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    renegotiation_price: Mapped[float | None] = mapped_column(Numeric(14, 2), nullable=True)
    winner_carrier_id: Mapped[int | None] = mapped_column(
        ForeignKey("carriers.id", ondelete="SET NULL"), nullable=True
    )
    delivery_business_days: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    client: Mapped["Client | None"] = relationship(back_populates="quotations")
    volumes: Mapped[list["QuotationVolume"]] = relationship(
        back_populates="quotation", cascade="all, delete-orphan"
    )
    proposals: Mapped[list["QuotationProposal"]] = relationship(
        back_populates="quotation", cascade="all, delete-orphan"
    )
    delivery_sla: Mapped["DeliverySla | None"] = relationship(
        back_populates="quotation", uselist=False, cascade="all, delete-orphan"
    )


class QuotationVolume(Base):
    __tablename__ = "quotation_volumes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    quotation_id: Mapped[int] = mapped_column(
        ForeignKey("quotations.id", ondelete="CASCADE"), nullable=False
    )
    sequence: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    length_cm: Mapped[float | None] = mapped_column(Float, nullable=True)
    width_cm: Mapped[float | None] = mapped_column(Float, nullable=True)
    height_cm: Mapped[float | None] = mapped_column(Float, nullable=True)
    weight_kg: Mapped[float | None] = mapped_column(Float, nullable=True)

    quotation: Mapped["Quotation"] = relationship(back_populates="volumes")


class QuotationProposal(Base):
    __tablename__ = "quotation_proposals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    quotation_id: Mapped[int] = mapped_column(
        ForeignKey("quotations.id", ondelete="CASCADE"), nullable=False
    )
    carrier_id: Mapped[int] = mapped_column(
        ForeignKey("carriers.id", ondelete="CASCADE"), nullable=False
    )
    quoted_price: Mapped[float | None] = mapped_column(Numeric(14, 2), nullable=True)
    quoted_days: Mapped[int | None] = mapped_column(Integer, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    quotation: Mapped["Quotation"] = relationship(back_populates="proposals")


class DeliverySla(Base):
    __tablename__ = "deliveries_sla"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    quotation_id: Mapped[int] = mapped_column(
        ForeignKey("quotations.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    expedition_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    expected_delivery_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    actual_delivery_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    exit_invoice_number: Mapped[str | None] = mapped_column(String(50), nullable=True)
    cte_number: Mapped[str | None] = mapped_column(String(50), nullable=True)
    billed_price: Mapped[float | None] = mapped_column(Numeric(14, 2), nullable=True)
    billing_audit: Mapped[str | None] = mapped_column(String(20), nullable=True)
    monitoring_status: Mapped[str] = mapped_column(String(30), default="VALIDA", nullable=False)
    delivered_flag: Mapped[str] = mapped_column(String(20), default="PENDENTE", nullable=False)
    occurrence_code: Mapped[str | None] = mapped_column(String(40), nullable=True)
    occurrence_detail: Mapped[str | None] = mapped_column(Text, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    quotation: Mapped["Quotation"] = relationship(back_populates="delivery_sla")