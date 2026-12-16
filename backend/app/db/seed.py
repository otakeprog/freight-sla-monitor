from datetime import date, datetime, timezone
import hashlib
from sqlalchemy import select
from sqlalchemy.orm import Session

import app.models  # noqa: F401
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models.integrations import EmailConfig
from app.models.master_data import Carrier, Client, Holiday, Packaging, Requester
from app.models.operations import DeliverySla, Quotation, QuotationProposal, QuotationVolume
from app.models.rbac import Permission, Role, RolePermission, User, UserPermissionOverride


def _hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def run_seed(db: Session) -> None:
    Base.metadata.create_all(bind=engine)

    roles_data = [
        ("ADM", "Administrador", "Acesso administrativo, usuarios e licencas/permissoes"),
        ("LOGISTICA", "Logistica", "Operacao de cotacoes, disparos, SLA, cadastros e DANFE"),
        ("VENDEDOR", "Vendedor", "Solicita cotacoes, consulta propostas e acompanha entregas"),
    ]
    roles_by_code: dict[str, Role] = {}
    for code, name, desc in roles_data:
        role = db.scalar(select(Role).where(Role.code == code))
        if not role:
            role = Role(code=code, name=name, description=desc)
            db.add(role)
            db.flush()
        roles_by_code[code] = role

    permissions_data = [
        ("quotations", "read", "quotations:read", "Visualizar cotacoes"),
        ("quotations", "create", "quotations:create", "Criar cotacoes"),
        ("quotations", "update", "quotations:update", "Editar cotacoes"),
        ("quotations", "delete", "quotations:delete", "Excluir cotacoes"),
        ("quotations", "dispatch", "quotations:dispatch", "Disparar cotacoes para transportadoras"),
        ("monitoring", "read", "monitoring:read", "Visualizar monitoramento e SLA"),
        ("monitoring", "update", "monitoring:update", "Atualizar status, entregas e ocorrencias"),
        ("monitoring", "export", "monitoring:export", "Exportar relatorios e CSV"),
        ("carriers", "read", "carriers:read", "Visualizar transportadoras"),
        ("carriers", "create", "carriers:create", "Cadastrar transportadoras"),
        ("carriers", "update", "carriers:update", "Editar transportadoras"),
        ("clients", "read", "clients:read", "Visualizar clientes"),
        ("clients", "create", "clients:create", "Cadastrar clientes"),
        ("clients", "update", "clients:update", "Editar clientes"),
        ("clients", "manage_rosa", "clients:manage_rosa", "Gerenciar alertas de CNPJ ROSA"),
        ("requesters", "read", "requesters:read", "Visualizar solicitantes/vendedores"),
        ("requesters", "create", "requesters:create", "Cadastrar solicitantes/vendedores"),
        ("packaging", "read", "packaging:read", "Visualizar embalagens"),
        ("packaging", "create", "packaging:create", "Cadastrar embalagens"),
        ("holidays", "read", "holidays:read", "Visualizar feriados"),
        ("holidays", "create", "holidays:create", "Cadastrar/sincronizar feriados"),
        ("danfe", "read", "danfe:read", "Visualizar NF-e / DANFE"),
        ("danfe", "create", "danfe:create", "Capturar/vincular NF-e / DANFE"),
        ("integrations", "read", "integrations:read", "Visualizar integracoes e logs"),
        ("integrations", "update", "integrations:update", "Configurar e-mail, APIs e webhooks"),
        ("users_licenses", "manage_permissions", "users_licenses:manage_permissions", "Gerir usuarios e permissoes"),
    ]
    perms_by_code: dict[str, Permission] = {}
    for resource, action, code, desc in permissions_data:
        perm = db.scalar(select(Permission).where(Permission.code == code))
        if not perm:
            perm = Permission(resource=resource, action=action, code=code, description=desc)
            db.add(perm)
            db.flush()
        perms_by_code[code] = perm

    role_grants: dict[str, list[str]] = {
        "ADM": list(perms_by_code.keys()),
        "LOGISTICA": [
            "quotations:read", "quotations:create", "quotations:update", "quotations:delete", "quotations:dispatch",
            "monitoring:read", "monitoring:update", "monitoring:export",
            "carriers:read", "carriers:create", "carriers:update",
            "clients:read", "clients:create", "clients:update", "clients:manage_rosa",
            "requesters:read", "requesters:create",
            "packaging:read", "packaging:create",
            "holidays:read", "holidays:create",
            "danfe:read", "danfe:create",
            "integrations:read", "integrations:update",
        ],
        "VENDEDOR": [
            "quotations:read", "quotations:create",
            "monitoring:read",
            "clients:read",
            "packaging:read",
            "holidays:read",
        ],
    }

    for role_code, perm_codes in role_grants.items():
        role = roles_by_code[role_code]
        for p_code in perm_codes:
            perm = perms_by_code[p_code]
            exists = db.scalar(
                select(RolePermission).where(
                    RolePermission.role_id == role.id,
                    RolePermission.permission_id == perm.id,
                )
            )
            if not exists:
                db.add(RolePermission(role_id=role.id, permission_id=perm.id))

    requester = db.scalar(select(Requester).where(Requester.code == "REQ-001"))
    if not requester:
        requester = Requester(
            code="REQ-001",
            name="Vendedor Exemplo",
            email="vendedor@freight.local",
            sector="Vendas",
            sector_category="Comercial",
            role_title="Executivo de Contas",
            is_active=True,
        )
        db.add(requester)
        db.flush()

    users_seed = [
        ("Admin Sistema", "admin@freight.local", "Admin@123", "ADM", None),
        ("Operacao Logistica", "logistica@freight.local", "Logistica@123", "LOGISTICA", None),
        ("Vendedor Exemplo", "vendedor@freight.local", "Vendedor@123", "VENDEDOR", requester.id),
    ]
    users_by_email: dict[str, User] = {}
    for name, email, raw_pwd, role_code, req_id in users_seed:
        user = db.scalar(select(User).where(User.email == email))
        if not user:
            user = User(
                name=name,
                email=email,
                password_hash=_hash_password(raw_pwd),
                role_id=roles_by_code[role_code].id,
                requester_id=req_id,
                is_active=True,
            )
            db.add(user)
            db.flush()
        users_by_email[email] = user

    vendedor_user = users_by_email["vendedor@freight.local"]
    export_perm = perms_by_code["monitoring:export"]
    override = db.scalar(
        select(UserPermissionOverride).where(
            UserPermissionOverride.user_id == vendedor_user.id,
            UserPermissionOverride.permission_id == export_perm.id,
        )
    )
    if not override:
        db.add(
            UserPermissionOverride(
                user_id=vendedor_user.id,
                permission_id=export_perm.id,
                allowed=True,
            )
        )

    carrier = db.scalar(select(Carrier).where(Carrier.code == "1"))
    if not carrier:
        carrier = Carrier(
            code="1",
            name="Transportadora Exemplo S.A.",
            is_active=True,
            default_emails="cotacao@transportadoraexemplo.com.br",
            tracking_url="https://rastreio.exemplo.com.br",
        )
        db.add(carrier)
        db.flush()

    client = db.scalar(select(Client).where(Client.cnpj == "12345678000199"))
    if not client:
        client = Client(
            cnpj="12345678000199",
            name="Cliente Destino Exemplo Ltda",
            cep="04010-000",
            street="Rua Exemplo",
            number="100",
            neighborhood="Vila Mariana",
            city="Sao Paulo",
            uf="SP",
            is_rosa=True,
            rosa_problem="Agendamento obrigatorio com 48h de antecedencia.",
            rosa_solution="Confirmar janela de recebimento antes do despacho.",
        )
        db.add(client)
        db.flush()

    packaging = db.scalar(select(Packaging).where(Packaging.code == "CX-01"))
    if not packaging:
        packaging = Packaging(
            code="CX-01",
            name="Caixa Papelao Padrao",
            length_cm=40.0,
            width_cm=30.0,
            height_cm=25.0,
            tare_weight_kg=0.8,
            supplier="Embalagens Exemplo",
            is_valid=True,
        )
        db.add(packaging)
        db.flush()

    holiday_date = date(2026, 12, 25)
    holiday = db.scalar(
        select(Holiday).where(
            Holiday.date == holiday_date,
            Holiday.scope == "NATIONAL",
            Holiday.name == "Natal",
        )
    )
    if not holiday:
        db.add(
            Holiday(
                date=holiday_date,
                name="Natal",
                scope="NATIONAL",
                uf=None,
                city=None,
                source="MANUAL",
            )
        )

    email_cfg = db.scalar(select(EmailConfig).where(EmailConfig.is_default.is_(True)))
    if not email_cfg:
        db.add(
            EmailConfig(
                provider="GMAIL",
                is_default=True,
                host="smtp.gmail.com",
                port=587,
                secure=True,
                sender_email="logistica@freight.local",
                is_active=True,
            )
        )

    quotation = db.scalar(select(Quotation).where(Quotation.code == "26/0001"))
    if not quotation:
        quotation = Quotation(
            code="26/0001",
            request_date=date(2026, 12, 16),
            requester_id=requester.id,
            created_by_user_id=vendedor_user.id,
            payment_mode="CIF",
            sender_cnpj="11222333000181",
            recipient_cnpj=client.cnpj,
            client_id=client.id,
            origin_city="Sao Paulo",
            origin_uf="SP",
            destination_city="Sao Paulo",
            destination_uf="SP",
            preference="PRECO_PRAZO",
            modal="RODOVIARIO",
            invoice_value=1500.00,
            cargo_content="Equipamentos de teste",
            packaging_id=packaging.id,
            winner_carrier_id=carrier.id,
            delivery_business_days=3,
        )
        db.add(quotation)
        db.flush()

        db.add(
            QuotationVolume(
                quotation_id=quotation.id,
                sequence=1,
                length_cm=40.0,
                width_cm=30.0,
                height_cm=25.0,
                weight_kg=5.2,
            )
        )
        db.add(
            QuotationProposal(
                quotation_id=quotation.id,
                carrier_id=carrier.id,
                quoted_price=120.00,
                quoted_days=3,
                notes="Cotacao inicial de referencia",
            )
        )
        db.add(
            DeliverySla(
                quotation_id=quotation.id,
                expedition_date=date(2026, 12, 16),
                expected_delivery_date=date(2026, 12, 21),
                monitoring_status="EM_ROTA",
                delivered_flag="PENDENTE",
                updated_at=datetime.now(timezone.utc),
            )
        )

    db.commit()


if __name__ == "__main__":
    session = SessionLocal()
    try:
        run_seed(session)
        print("Seed executado com sucesso!")
    finally:
        session.close()