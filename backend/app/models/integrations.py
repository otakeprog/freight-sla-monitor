from datetime import date, datetime
from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class InvoiceDanfe(Base):
    __tablename__ = "invoices_danfe"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    quotation_id: Mapped[int | None] = mapped_column(
        ForeignKey("quotations.id", ondelete="SET NULL"), nullable=True
    )
    access_key: Mapped[str] = mapped_column(String(44), unique=True, nullable=False, index=True)
    invoice_number: Mapped[str | None] = mapped_column(String(40), nullable=True)
    series: Mapped[str | None] = mapped_column(String(10), nullable=True)
    issue_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    emitter_cnpj: Mapped[str | None] = mapped_column(String(18), nullable=True)
    recipient_cnpj: Mapped[str | None] = mapped_column(String(18), nullable=True)
    total_value: Mapped[float | None] = mapped_column(Numeric(14, 2), nullable=True)
    xml_content: Mapped[str | None] = mapped_column(Text, nullable=True)
    danfe_pdf_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    capture_status: Mapped[str] = mapped_column(String(20), default="PENDING", nullable=False)
    capture_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class EmailConfig(Base):
    __tablename__ = "email_configs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    provider: Mapped[str] = mapped_column(String(30), default="GMAIL", nullable=False)
    is_default: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    host: Mapped[str | None] = mapped_column(String(160), nullable=True)
    port: Mapped[int | None] = mapped_column(Integer, nullable=True)
    secure: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    sender_email: Mapped[str] = mapped_column(String(160), nullable=False)
    credentials_ref: Mapped[str | None] = mapped_column(String(160), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class EmailLog(Base):
    __tablename__ = "email_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    quotation_id: Mapped[int | None] = mapped_column(
        ForeignKey("quotations.id", ondelete="SET NULL"), nullable=True
    )
    provider: Mapped[str] = mapped_column(String(30), nullable=False)
    recipients_to: Mapped[str] = mapped_column(Text, nullable=False)
    recipients_cc: Mapped[str | None] = mapped_column(Text, nullable=True)
    subject: Mapped[str] = mapped_column(String(255), nullable=False)
    body_preview: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="QUEUED", nullable=False)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class CarrierEvent(Base):
    __tablename__ = "carrier_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    carrier_id: Mapped[int | None] = mapped_column(
        ForeignKey("carriers.id", ondelete="SET NULL"), nullable=True
    )
    quotation_id: Mapped[int | None] = mapped_column(
        ForeignKey("quotations.id", ondelete="SET NULL"), nullable=True
    )
    external_reference: Mapped[str | None] = mapped_column(String(120), nullable=True)
    normalized_status: Mapped[str | None] = mapped_column(String(60), nullable=True)
    event_timestamp: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    raw_payload: Mapped[dict | list | None] = mapped_column(JSONB, nullable=True)
    processed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())